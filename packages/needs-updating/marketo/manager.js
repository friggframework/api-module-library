const {ModuleManager} = require('@friggframework/core');
const {Api} = require('./api.js');
const {Entity} = require('./entity');
const {Credential} = require('./credential.js');
const Config = require('./defaultConfig.json');

class Manager extends ModuleManager {
    static Credential = Credential;
    static Entity = Entity;

    constructor(params) {
        super(params);
    }

    static getName() {
        return Config.name;
    }

    static async getInstance(params = {}) {

        const instance = new Manager(params);

        if (params.entityId) {
            instance.entity = await instance.entityMO.get(params.entityId);

            if (!instance.entity) {
                throw new Error(`No entity exists with ID ${params.entityId}`);
            }

            instance.credential = await instance.credentialMO.get(
                instance.entity.credential
            );
        } else if (params.credentialId) {
            instance.credential = await instance.credentialMO.get(
                params.credentialId
            );

            if (!instance.credential) {
                throw new Error('Marketo credentials not found');
            }
        }

        instance.api = new Api({
            delegate: instance,
            munchkin_id: instance.entity?.munchkin_id,
            client_id: instance.credential?.client_id,
            client_secret: instance.credential?.client_secret,
        });

        return instance;
    }

    async getAuthorizationRequirements(params) {
        return {
            type: 'Form',
            data: {
                jsonSchema: {
                    title: 'Authorization Credentials',
                    description: 'A simple form example.',
                    type: 'object',
                    required: ['munchkin_id', 'services'],
                    properties: {
                        munchkin_id: {
                            type: 'string',
                            title: 'Please enter your Munchkin ID.',
                        },
                        services: {
                            type: 'array',
                            title: 'Services',
                            items: {
                                type: 'object',
                                properties: {
                                    name: {
                                        type: 'string',
                                        title: 'Please enter the name of the service.',
                                    },
                                    client_id: {
                                        type: 'string',
                                        title: 'Please enter the client_id for the service.',
                                    },
                                    client_secret: {
                                        type: 'string',
                                        title: 'Please enter the client_secret for the service.',
                                    },
                                },
                                required: [
                                    'name',
                                    'client_id',
                                    'client_secret',
                                ],
                            },
                        },
                    },
                },
                uiSchema: {
                    'ui:order': ['munchkin_id', 'services'],
                    munchkin_id: {
                        'ui:help': 'The Munchkin ID for the Marketo account',
                    },
                    services: {
                        'ui:help': 'Please add 1 or more services',
                    },
                },
            },
        };
    }

    async processAuthorizationCallback(params) {

        const {munchkin_id, services} = params.data;
        const created = [];

        for (const service of services) {
            const {service_name, client_id, client_secret} = service;

            const credential = await this.credentialMO.upsert(
                {
                    user: this.userId,
                    client_id,
                },
                {
                    client_secret,
                }
            );

            const entity = await this.entityMO.upsert(
                {
                    munchkin_id,
                    externalId: client_id,
                    user: this.userId,
                },
                {
                    name: service_name,
                    credential: credential._id,
                }
            );

            created.push({entity, credential});
        }

        const {entity, credential} = created[0];

        this.api.munchkin_id = entity.munchkin_id;
        this.api.client_id = credential.client_id;
        this.api.client_secret = credential.client_secret;

        await this.testAuth();

        return {
            type: Manager.getName(),
            entity_id: entity._id,
            credential_id: credential._id,
        };
    }

    async testAuth() {
        await this.api.refreshAuth();

        const response = await this.api.describeLeads();

        if (this.api.checkExpired(response)) {
            throw new Error('Not authenticated to Marketo');
        }
    }

    async deauthorize() {
        this.api = new Api();

        const entity = await this.entityMO.getByUserId(this.userId);

        if (entity.credential) {
            await this.credentialMO.delete(entity.credential);
            entity.credential = undefined;
            await entity.save();
        }
    }

    async receiveNotification(notifier, delegateString, object = null) {
        if (!(notifier instanceof Api)) return;

        if (delegateString === this.api.DLGT_TOKEN_DEAUTHORIZED) {
            await this.deauthorize();
        } else if (delegateString === this.api.DLGT_INVALID_AUTH) {
            const credentials = await this.credentialMO.list({
                user: this.userId,
            });
            if (credentials.length === 1) {
                return (this.credential = this.credentialMO.update(
                    credentials[0]._id,
                    {auth_is_valid: false}
                ));
            }
            if (credentials.length > 1) {
                throw new Error('User has multiple credentials???');
            } else if (credentials.length === 0) {
                throw new Error(
                    'How are we marking nonexistant credentials invalid???'
                );
            }
        }
    }
}

module.exports = Manager;
