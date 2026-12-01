const {FetchError, get, OAuth2Requester} = require('@friggframework/core');
const qs = require('qs');


class Api extends OAuth2Requester {
    constructor(params) {
        super(params);

        this.baseUrl = 'https://slack.com/api';
        this.client_id = process.env.SLACK_CLIENT_ID;
        this.client_secret = process.env.SLACK_CLIENT_SECRET;
        this.scope = process.env.SLACK_SCOPE;
        this.user_scope = process.env.SLACK_USER_SCOPE || '';
        this.redirect_uri = get(
            params,
            'redirect_uri',
            `${process.env.REDIRECT_URI}/slack`
        );
        this.access_token = get(params, 'access_token', null);

        this.URLs = {
            authorize: 'https://slack.com/oauth/v2/authorize',
            access_token: '/oauth.v2.access',
            authTest: '/auth.test',
            listTeams: '/auth.teams.list',

            getChannel: '/conversations.info',
            listChannels: '/conversations.list',
            createChannel: '/conversations.create',
            updateChannel: '/conversations.update',
            closeChannel: '/conversations.close',
            archiveChannel: '/conversations.archive',
            inviteUsersToChannel: '/conversations.invite',
            renameChannel: '/conversations.rename',
            getChannelHistory: '/conversations.history',
            getChannelMembers: '/conversations.members',

            getMessagePermalink: '/chat.getPermalink',
            postMessage: '/chat.postMessage',
            postEphemeral: '/chat.postEphemeral',
            updateMessage: '/chat.update',
            deleteMessage: '/chat.delete',
            postUnfurl: '/chat.unfurl',

            getFile: '/files.info',
            listFiles: '/files.list',
            uploadFile: '/files.upload',
            deleteFile: '/files.delete',
            getFileUploadURLExternal: '/files.completeUploadExternal',
            completeFileUploadExternal: '/files.getUploadURLExternal',
            getRemoteFile: '/files.remote.info',
            listRemoteFiles: '/files.remote.list',
            addRemoteFile: '/files.remote.add',
            updateRemoteFile: '/files.remote.update',
            removeRemoteFile: '/files.remote.remove',
            shareRemoteFile: '/files.remote.share',
            revokeFilePublicURL: '/files.revokePublicURL',
            sharedFilePublicURL: '/files.sharedPublicURL',

            lookupUserByEmail: '/users.lookupByEmail',
            getUserProfileById: '/users.profile.get',
            getUserById: '/users.info',

            openView: '/views.open',
            publishView: '/views.publish',
            updateView: '/views.update',
            pushView: '/views.push',
        };

        this.tokenUri = this.baseUrl + this.URLs.access_token;
    }

    async setTokens(params) {
        this.access_token = get(params, 'access_token');
        this.refresh_token = get(params, 'refresh_token', null);
        const authedUser = get(params, 'authed_user', null);
        const accessExpiresIn = get(params, 'expires_in', null);
        const refreshExpiresIn = get(
            params,
            'x_refresh_token_expires_in',
            null
        );

        if (authedUser && authedUser.access_token) {
            this.access_token = authedUser.access_token;
        }

        this.accessTokenExpire = new Date(Date.now() + accessExpiresIn * 1000);
        this.refreshTokenExpire = new Date(Date.now() + refreshExpiresIn * 1000);

        await this.notify(this.DLGT_TOKEN_UPDATE);
    }

    async _request(url, options, i = 0) {
        let encodedUrl = encodeURI(url);
        if (options.query) {
            let queryBuild = '?';
            for (const key in options.query) {
                queryBuild += `${encodeURIComponent(key)}=${encodeURIComponent(
                    options.query[key]
                )}&`;
            }
            encodedUrl += queryBuild.slice(0, -1);
        }

        options.headers = await this.addAuthHeaders(options.headers);

        const response = await this.fetch(encodedUrl, options);
        const parsedResponse = await this.parsedBody(response);
        const {status} = response;
        const {ok, error} = parsedResponse;
        console.log(parsedResponse);

        if ((status === 429 || status >= 500) && i < this.backOff.length) {
            const delay = this.backOff[i] * 1000;
            await new Promise((resolve) => setTimeout(resolve, delay));
            return this._request(url, options, i + 1);
        } else if (
            parsedResponse.error === 'invalid_auth' ||
            parsedResponse.error === 'auth_expired' ||
            parsedResponse.error === 'token_expired' ||
            parsedResponse.error === 'token_revoked'
        ) {
            if (!this.isRefreshable || this.refreshCount > 0) {
                await this.notify(this.DLGT_INVALID_AUTH);
            } else {
                this.refreshCount++;
                await this.refreshAuth();
                return this._request(url, options, i + 1);
            }
        }

        if (!ok) {
            throw await FetchError.create({
                resource: encodedUrl,
                init: options,
                response,
                body: parsedResponse,
            });
        }

        return parsedResponse;
    }

    async addAuthHeaders(headers) {
        if (this.access_token) {
            headers.Authorization = `Bearer ${this.access_token}`;
        }
        if (!headers['Content-Type'])
            headers['Content-Type'] = 'application/json';
        if (!headers['Accept']) headers['Accept'] = 'application/json';

        return headers;
    }

    getAuthorizationUri() {
        const authUri = encodeURI(
            `${this.URLs.authorize}?state=${this.state}&client_id=${this.client_id}&scope=${this.scope}&user_scope=${this.user_scope}&redirect_uri=${this.redirect_uri}`
        );
        return authUri;
    }

    // for backwards compatibility
    getAuthUri() {
        return this.getAuthorizationUri();
    }

    async listTeams() {
        const options = {
            url: this.baseUrl + this.URLs.listTeams,
        };
        const response = await this._get(options);
        return response;
    }

    async authTest() {
        const options = {
            url: this.baseUrl + this.URLs.authTest,
            body: null,
        };
        const response = await this._post(options);
        return response;
    }

    async lookupUserByEmail(email) {
        const options = {
            url: this.baseUrl + this.URLs.lookupUserByEmail + `?email=${email}`,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                Accept: 'application/json',
            },
        };
        const response = await this._get(options);
        return response;
    }

    async getUserProfileById(userId) {
        const options = {
            url:
                this.baseUrl + this.URLs.getUserProfileById + `?user=${userId}`,
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
        };
        const response = await this._get(options);
        return response;
    }

    async getUserById(userId) {
        const options = {
            url: this.baseUrl + this.URLs.getUserById + `?user=${userId}`,
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
        };
        const response = await this._get(options);
        return response;
    }

    // Args:
    // channel: string, required
    // message_ts: string, required
    async getMessagePermalink(query) {
        const options = {
            url: this.baseUrl + this.URLs.getMessagePermalink,
            query,
        };
        const response = await this._get(options);
        return response;
    }

    // Args:
    // channel: string, required
    // At least one required:
    //      attachments: string
    //      blocks: blocks[] as string
    //      text: string
    // as_user: boolean, optional
    // icon_emoji: string, optional
    // icon_url: string, optional
    // link_names: boolean, optional
    // metadata: string, optional
    // mrkdwn: boolean, optional
    // parse: string, optional
    // reply_broadcast: boolean, optional
    // thread_ts: string, optional
    // unfurl_links: boolean, optional
    // unfurl_media: boolean, optional
    // username: string, optional
    async postMessage(body) {
        const options = {
            url: this.baseUrl + this.URLs.postMessage,
            body,
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            }
        };
        const response = await this._post(options);
        return response;
    }

    async postUnfurl(body) {
        const options = {
            url: this.baseUrl + this.URLs.postUnfurl,
            body,
        };
        const response = await this._post(options);
        return response;
    }

    // Args:
    // channel: string, required
    // user: string, required
    // At least one required:
    //      attachments: string
    //      blocks: blocks[] as string
    //      text: string
    // as_user: boolean, optional
    // icon_emoji: string, optional
    // icon_url: string, optional
    // link_names: boolean, optional
    // parse: string, optional
    // thread_ts: string, optional
    // username: string, optional
    async postEphemeral(body) {
        const options = {
            url: this.baseUrl + this.URLs.postEphemeral,
            body,
        };
        const response = await this._post(options);
        return response;
    }

    // Args:
    // channel: string, required
    // ts: string, required
    // as_user: boolean, optional
    // attachments: string, optional
    // blocks: blocks[] as string, optional
    // file_ids: array, optional
    // link_names: boolean, optional
    // metadata: string, optional
    // parse: string, optional
    // reply_broadcast: boolean, optional
    // text: string, optional
    async updateMessage(body) {
        const options = {
            url: this.baseUrl + this.URLs.updateMessage,
            body,
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            }
        };
        const response = await this._post(options);
        return response;
    }

    // Args:
    // channel: string, required
    // ts: string, required
    // as_user: boolean, required
    async deleteMessage(body) {
        const options = {
            url: this.baseUrl + this.URLs.deleteMessage,
            body,
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            }
        };
        const response = await this._post(options);
        return response;
    }

    // Args:
    // count: integer, optional
    // cursor: string, optional
    // limit: integer, optional
    // page: integer, optional
    async getFile(query) {
        const options = {
            url: this.baseUrl + this.URLs.getFile,
            query,
        };
        const response = await this._get(options);
        return response;
    }

    // Args:
    // channel: string, optional
    // count: integer, optional
    // files: string, optional
    // page: integer, optional
    // show_files_hidden_by_limit: boolean, optional
    // team_id: string, optional
    // ts_from: string, optional
    // ts_to: string, optional
    // types: string, optional
    // user: string, optional
    async listFiles(query) {
        const options = {
            url: this.baseUrl + this.URLs.listFiles,
            query,
        };
        const response = await this._get(options);
        return response;
    }

    // Args:
    // channels: string, optional
    // content: string, optional - If omitting this parameter, you must submit file.
    // file: file, optional - If omitting this parameter, you must submit content.
    // filename: string, optional
    // filetype: string, optional
    // initial_comment: string, optional
    // thread_ts: string, optional
    // title: string, optional
    async uploadFile(body) {
        const options = {
            url: this.baseUrl + this.URLs.uploadFile,
            body,
        };
        const response = await this._post(options);
        return response;
    }

    // Args:
    // file: string, required
    async deleteFile(body) {
        const options = {
            url: this.baseUrl + this.URLs.deleteFile,
            body,
        };
        const response = await this._post(options);
        return response;
    }

    // Args:
    // external_id: string, optional
    // file: string, optional
    async getRemoteFile(query) {
        const options = {
            url: this.baseUrl + this.URLs.getRemoteFile,
            query,
        };
        const response = await this._get(options);
        return response;
    }

    // Args:
    // channel: string, optional
    // cursor: string, optional
    // limit: integer, optional
    // ts_from: string, optional
    // ts_to: string, optional
    async listRemoteFiles(query) {
        const options = {
            url: this.baseUrl + this.URLs.listRemoteFiles,
            query,
        };
        const response = await this._get(options);
        return response;
    }

    // Args:
    // title: string, required
    // external_id: string, required
    // external_url: string, required
    // filetype: string, optional
    // indexable_file_contents: file, optional
    // preview_image: file, optional
    async addRemoteFile(query) {
        const options = {
            url: this.baseUrl + this.URLs.addRemoteFile,
            query,
        };
        const response = await this._get(options);
        return response;
    }

    // Args:
    // channels: string, required
    // external_id: string, optional
    // file: string, optional
    async shareRemoteFile(query) {
        const options = {
            url: this.baseUrl + this.URLs.shareRemoteFile,
            query,
        };
        const response = await this._get(options);
        return response;
    }

    // Args:
    // file: string, optional
    // external_id: string, optional
    // title: string, optional
    // external_url: string, optional
    // filetype: string, optional
    // indexable_file_contents: file, optional
    // preview_image: file, optional
    async updateRemoteFile(query) {
        const options = {
            url: this.baseUrl + this.URLs.updateRemoteFile,
            query,
        };
        const response = await this._get(options);
        return response;
    }

    // Args:
    // external_id: string, optional
    // file: string, optional
    async removeRemoteFile(query) {
        const options = {
            url: this.baseUrl + this.URLs.removeRemoteFile,
            query,
        };
        const response = await this._get(options);
        return response;
    }

    // Args:
    // name: string, required
    // is_private: boolean, optional
    async createChannel(body) {
        const options = {
            url: this.baseUrl + this.URLs.createChannel,
            body,
        };
        const response = await this._post(options);
        return response;
    }

    // Args:
    // channel: string, required
    // users: array, required
    async inviteUsersToChannel(body) {
        const options = {
            url: this.baseUrl + this.URLs.inviteUsersToChannel,
            body,
        };
        const response = await this._post(options);
        return response;
    }

    // Args:
    // channel: string, required
    // cursor: string, optional
    // limit: integer, optional
    // latest: integer, optional
    // oldest: integer, optional
    // inclusive: boolean, optional
    async getChannelHistory(body) {
        const options = {
            url: this.baseUrl + this.URLs.getChannelHistory,
            body: qs.stringify(body),
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        };
        const response = await this._post(options, false);
        return response;
    }

    // Args:
    // channel: string, required
    // cursor: string, optional
    // limit: integer, optional
    async getChannelMembers(query) {
        const options = {
            url: this.baseUrl + this.URLs.getChannelMembers,
            query,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        };
        const response = await this._get(options);
        return response;
    }

    async listChannels(query) {
        const options = {
            url: this.baseUrl + this.URLs.listChannels,
            query,
        };
        const response = await this._get(options);
        return response;
    }

    async openView(body) {
        const options = {
            url: this.baseUrl + this.URLs.openView,
            body,
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            }
        };
        const response = await this._post(options);
        return response;
    }

    async updateView(body) {
        const options = {
            url: this.baseUrl + this.URLs.updateView,
            body,
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            }
        };
        const response = await this._post(options);
        return response;
    }

    async pushView(body) {
        const options = {
            url: this.baseUrl + this.URLs.pushView,
            body,
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            }
        };
        const response = await this._post(options);
        return response;
    }

    async publishView(body) {
        const options = {
            url: this.baseUrl + this.URLs.publishView,
            body,
        };
        const response = await this._post(options);
        return response;
    }
}

module.exports = {Api};
