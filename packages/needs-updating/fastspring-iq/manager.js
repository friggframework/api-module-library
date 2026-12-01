const {ModuleManager, get} = require('@friggframework/core');
const {Credential} = require('./models/credential');
const {Entity} = require('./models/entity');
const {Api} = require('./api');

const MANAGER_NAME = 'fastspring-iq';

class Manager extends ModuleManager {
    static Entity = Entity;
    static Credential = Credential;

    constructor(params) {
        super(params);
    }

    static getName() {
        return MANAGER_NAME;
    }

    static async getInstance(params) {
        const instance = new this(params);

        const apiParams = {delegate: instance};

        if (params.entityId) {
            instance.entity = await Entity.findById(params.entityId);
            const credential = await Credential.findById(
                instance.entity.credential
            );
            instance.credential = credential;
            apiParams.accessToken = credential.accessToken;
            apiParams.refreshToken = credential.refreshToken;
            apiParams.accessTokenExpire = credential.accessTokenExpire;
            apiParams.refreshTokenExpire = credential.refreshTokenExpire;
            apiParams.realmId = credential.realmId;
        }
        instance.api = await new Api(apiParams);

        return instance;
    }

    async testAuth() {
        let validAuth = false;
        try {
            if (await this.api.getOrganizationDetails()) validAuth = true;
        } catch (e) {
            console.log(e);
        }
        return validAuth;
    }

    async getAuthorizationRequirements() {
        return {
            url: this.api.getAuthorizationUri(),
            type: 'oauth2',
        };
    }

    async processAuthorizationCallback(params) {
        const data = get(params, 'data');
        const code = get(data, 'code');

        await this.getAccessToken(code);
        const entity = await Entity.findByUserId(this.userId);
        return {
            id: entity.id,
            type: Manager.getName(),
        };
    }

    checkUserAuthorized() {
        return this.api.isAuthenticated();
    }

    async deauthorize() {
        this.api = new Api();

        const entity = await Entity.findByUserId(this.userId);
        if (entity.credential) {
            await Credential.delete(entity.credential);
            entity.credential = undefined;
            await entity.save();
        }
    }

    getOrCreateClient() {
    }

    async getAccessToken(code) {
        await this.api.getTokenFromCode(code);
    }

    async sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    async receiveNotification(notifier, delegateString, object = null) {
        try {
            if (notifier instanceof Api) {
                if (delegateString === this.api.DLGT_TOKEN_UPDATE) {
                    console.log(`should update the token: ${object}`);
                    const updatedToken = {
                        accessToken: this.api.access_token,
                        refreshToken: this.api.refresh_token,
                        accessTokenExpire: this.api.accessTokenExpire,
                    };

                    if (!this.entity) {
                        this.throwException(
                            'No entity found on the Manager during Token Update... something is wrong'
                        );
                    }
                    const {credentials} = this.entity;
                    const credentialObject = {};

                    if (!credentials) {
                        credentialObject.credential = await Credential.create(
                            updatedToken
                        );
                        credentialObject.type = this.type;
                        await Entity.model.updateOne(
                            {_id: this.entity.id},
                            {$push: {credentials: credentialObject}}
                        );
                    } else {
                        const existingCred = credentials.find(
                            (credential) => credential.type === this.type
                        );
                        if (existingCred) {
                            this.credential = await Credential.findOneAndUpdate(
                                {_id: existingCred.credential},
                                {$set: updatedToken},
                                {useFindAndModify: true, new: true}
                            );
                        } else {
                            credentialObject.credential =
                                await Credential.create(updatedToken);
                            credentialObject.type = this.type;
                            await Entity.model.findOneAndUpdate(
                                {_id: this.entity.id},
                                {$push: {credentials: credentialObject}}
                            );
                        }
                    }
                }
                if (delegateString === this.api.DLGT_TOKEN_DEAUTHORIZED) {
                    await this.deauthorize();
                    console.log(this.checkUserAuthorized());
                }
            }
        } catch (e) {
            console.log('error yo');
        }
    }
}

module.exports = Manager;
