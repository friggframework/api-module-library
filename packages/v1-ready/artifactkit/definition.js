const { createHash } = require('node:crypto');
const { Api } = require('./api');
const { ARTIFACT_ID } = require('./lead-client');
const config = require('./defaultConfig.json');

const LEAD_KEY = /^akl_[0-9a-f]{64}$/;
const ACCOUNT_KEY = /^ak_[0-9a-f]{64}$/;

function authDetails(api, userId) {
    if (!api.isAuthenticated()) throw new Error('ArtifactKit credential is missing');
    return {
        identifiers: {
            externalId: createHash('sha256').update(api.api_key).digest('hex'),
            user: userId,
        },
        details: {},
    };
}

const Definition = {
    API: Api,
    getName: () => config.name,
    moduleName: config.name,
    modelName: 'ArtifactKit',
    requiredAuthMethods: {
        getAuthorizationRequirements: () => ({
            type: 'apiKey',
            data: {
                jsonSchema: {
                    title: 'Connect ArtifactKit Cloud',
                    type: 'object',
                    required: ['api_key'],
                    properties: {
                        api_key: { type: 'string', title: 'Agent token or lead feed key' },
                        artifact_id: { type: 'string', title: 'Artifact ID for a lead feed key' },
                    },
                },
                uiSchema: {
                    api_key: { 'ui:widget': 'password' },
                },
            },
        }),
        setAuthParams: async (api, params) => {
            const key = params.api_key ?? params.access_token;
            if (LEAD_KEY.test(key)) {
                if (!ARTIFACT_ID.test(params.artifact_id ?? '')) {
                    throw new Error('Enter the artifact ID for this lead feed key');
                }
                api.artifact_id = params.artifact_id;
            } else if (ACCOUNT_KEY.test(key)) {
                api.artifact_id = null;
            } else {
                throw new Error('Enter an ArtifactKit agent token or lead feed key');
            }
            api.setApiKey(key);
        },
        testAuthRequest: async (api) =>
            api.artifact_id ? api.leads().listLeads() : api.listArtifacts(),
        getEntityDetails: async (api, _callbackParams, _tokenResponse, userId) => ({
            ...authDetails(api, userId),
            details: { name: api.artifact_id ?? 'ArtifactKit Cloud' },
        }),
        getCredentialDetails: async (api, userId) => authDetails(api, userId),
        apiPropertiesToPersist: { credential: ['api_key', 'artifact_id'], entity: [] },
    },
};

module.exports = { Definition };
