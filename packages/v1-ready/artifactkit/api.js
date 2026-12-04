const { ApiKeyRequester } = require('@friggframework/core');
const { ARTIFACTKIT_API_VERSION, ARTIFACTKIT_API_ORIGIN, artifactPath, createLeadClient } = require('./lead-client');

class Api extends ApiKeyRequester {
    constructor(params = {}) {
        super(params);
        this.setApiKey(params.api_key ?? params.access_token ?? null);
        this.artifact_id = params.artifact_id ?? null;
    }

    async addAuthHeaders(headers) {
        if (this.api_key) headers.Authorization = 'Bearer ' + this.api_key;
        return headers;
    }

    #send({ method, path, body }) {
        const headers = { 'ArtifactKit-Version': ARTIFACTKIT_API_VERSION };
        if (body !== undefined) headers['Content-Type'] = 'application/json';
        return this._request(ARTIFACTKIT_API_ORIGIN + path, {
            method,
            headers,
            redirect: 'error',
            ...(body !== undefined && { body: JSON.stringify(body) }),
        });
    }

    listArtifacts() {
        return this.#send({ method: 'GET', path: '/api/artifacts' });
    }
    publishArtifact(body) {
        return this.#send({ method: 'POST', path: '/api/artifacts', body });
    }
    getArtifact(id) {
        return this.#send({ method: 'GET', path: artifactPath(id) });
    }
    updateArtifact(id, body) {
        return this.#send({ method: 'PATCH', path: artifactPath(id), body });
    }
    deleteArtifact(id) {
        return this.#send({ method: 'DELETE', path: artifactPath(id) });
    }
    shareArtifact(id) {
        return this.#send({ method: 'POST', path: artifactPath(id) + '/share' });
    }
    revokeShare(id) {
        return this.#send({ method: 'DELETE', path: artifactPath(id) + '/share' });
    }
    leads(artifactId = this.artifact_id) {
        return createLeadClient({ artifactId, request: this.#send.bind(this) });
    }
}

module.exports = { Api };
