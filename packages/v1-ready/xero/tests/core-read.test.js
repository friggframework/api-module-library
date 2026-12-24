const { Api } = require('../api');

test('getAccounts uses the Core requester with the injected transport', async () => {
    const payload = { Accounts: [] };
    const fetch = jest.fn(async () => Response.json(payload));
    const api = new Api({
        access_token: 'fixture-token',
        client_id: 'fixture-client',
        client_secret: 'fixture-secret',
        tenantId: 'fixture-org',
        fetch,
    });
    await expect(api.getAccounts()).resolves.toEqual(payload);
    expect(fetch).toHaveBeenCalledTimes(1);
    const [[url, init]] = fetch.mock.calls;
    expect(url).toBe('https://api.xero.com/api.xro/2.0/Accounts');
    expect(init.method).toBe('GET');
    const headers = new Headers(init.headers);
    expect(headers.get('authorization')).toBe('Bearer fixture-token');
    expect(headers.get('xero-tenant-id')).toBe('fixture-org');
});

test('invoice filters survive exactly one URL decode', async () => {
    const fetch = jest.fn(async () => Response.json({ Invoices: [] }));
    const api = new Api({
        access_token: 'fixture-token',
        tenantId: 'fixture-org',
        fetch,
    });
    const where = 'Reference=="A+B & C"';
    await api.getInvoices({ where, page: 2 });
    const query = new URL(fetch.mock.calls[0][0]).searchParams;
    expect(query.get('where')).toBe(where);
    expect(query.get('page')).toBe('2');
});
