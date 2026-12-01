const SalesRightAPI = require('../api');

function validateQuote(quoteData) {
    expect(typeof quoteData.id).toBe('string');
    expect(typeof quoteData.organizationId).toBe('string');
    expect(typeof quoteData.sourceType).toBe('string');
    expect(typeof quoteData.updatedAt).toBe('string');
    expect(typeof quoteData.createdAt).toBe('string');
}

function validateWebhook(webhookData) {
    expect(typeof webhookData.id).toBe('string');
    expect(typeof webhookData.updatedAt).toBe('string');
    expect(typeof webhookData.createdAt).toBe('string');
}

const createQuoteBody = {
    name: 'CloudCompany Product Pricing',
    sourceType: '',
    sourceDocumentId: '',
    sourceOpportunityId: '',
    sourceUserId: '',
    sourceUsername: '',
    expiresAt: '2020-07-18T14:43:38+0000',
    limitViews: '',
    passwordProtect: '',
    tiers: [
        {
            id: 'tierId-1234',
            title: 'Tier 1',
            description: 'Description of Tier 1',
            parentSourceDocumentId: '',
            recurringPeriod: 'Monthly',
            recurringType: 'Recurring',
            currency: 'USD',
            price: '20000',
            quantity: '1',
            discount: '3000',
            totalPrice: '17000',
        },
    ],
    services: [
        {
            description:
                '3 x 90 minute on-boarding sessions with one our specialists',
            parentSourceDocumentId: '',
        },
    ],
};

const updateQuoteBody = {
    sourceType: 'Hi',
};

describe('SalesRight API Class', () => {
    let newQuoteId;
    let createdQuoteWebhookId;
    let updatedQuoteWebhookId;
    let quoteActivityWebhookId;
    const createdQuoteWebhookUrl =
        'https://webhook.site/e6fb747c-903d-43f0-a02f-32bf6a8b738c';

    const api = new SalesRightAPI(
        process.env.SALESRIGHT_EMAIL,
        process.env.SALESRIGHT_PASSWORD
    );

    it.skip('Should set an access token', async () => {
        const res = await api.authorization();
        api.setAccessToken(res.jwt);
        expect(api.access_token).equal(res.jwt);
        expect(res.email).equal(api.email);
    });

    it.skip('Should return basic user information', async () => {
        const res = await api.getUserInfo();
        expect(res.organization.api_key).equal(api.apiKey);
        expect(res.organization.id).equal(api.organizationId);
    });

    it.skip('Should list activities', async () => {
        const res = await api.listActivities();
        expect(res).instanceOf(Array);
    });

    it.skip('Should list quotes', async () => {
        const res = await api.listQuotes();
        expect(res).instanceOf(Array);
        const actualTitles = res.filter((quote) => quote.title !== undefined);
        console.log(actualTitles);
        actualTitles.length >= 1
            ? (quoteWithTitle = actualTitles[0].title)
            : (quoteWithTitle = 'No quotes with titles found');
        res.forEach((quote) => validateQuote(quote));
    });

    it.skip('Should create a webhook for a created activity', async () => {
        const res = await api.quoteActivityWebhook(
            'https://webhook.site/20e4783c-27c3-497d-8dc8-7221b9ab897d'
        );
        expect(res.topic).equal('activities/create');
        validateWebhook(res);
        quoteActivityWebhookId = res.id;
    });

    it.skip('Should create a webhook for a created quote', async () => {
        const res = await api.createdQuoteWebhook(createdQuoteWebhookUrl);
        expect(res).instanceOf(Object);
        expect(res.topic).equal('quotes/create');
        createdQuoteWebhookId = res.id;
        validateWebhook(res);
    });

    it.skip('Should create a webhook for an updated quote', async () => {
        const res = await api.updatedQuoteWebhook(
            'https://webhook.site/faeeb098-14be-4120-ab3b-f4cb69856359'
        );
        expect(res.topic).equal('quotes/update');
        updatedQuoteWebhookId = res.id;
        validateWebhook(res);
    });

    it.skip('Should create a quote', async () => {
        const res = await api.createQuote(createQuoteBody);
        console.log(res);
        validateQuote(res);
        newQuoteId = res.id;
    });

    it.skip('Should Update a Quote', async () => {
        const res = await api.updateQuote(newQuoteId, updateQuoteBody);
        console.log(res);
        expect(res.id).equal(newQuoteId);
        expect(res.sourceType).equal(updateQuoteBody.sourceType);
        validateQuote(res);
    });

    it.skip('Should delete webhooks', async () => {
        const res = await api.deleteWebhook(createdQuoteWebhookId);
        expect(res.status).equal(204);
        await api.deleteWebhook(updatedQuoteWebhookId);
        await api.deleteWebhook(quoteActivityWebhookId);
    });
});
