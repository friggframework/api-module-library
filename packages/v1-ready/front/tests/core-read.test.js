const { Api } = require('../api');

test('listTags uses the Core requester with the injected transport', async () => {
    const payload = { _results: [] };
    const fetch = jest.fn(async () => Response.json(payload));
    const api = new Api({
        access_token: 'fixture-token',
        client_id: 'fixture-client',
        client_secret: 'fixture-secret',
        fetch,
    });
    await expect(api.listTags()).resolves.toEqual(payload);
    expect(fetch).toHaveBeenCalledTimes(1);
    const [[url, init]] = fetch.mock.calls;
    expect(url).toBe('https://api2.frontapp.com/tags');
    expect(init.method).toBe('GET');
    const headers = new Headers(init.headers);
    expect(headers.get('authorization')).toBe('Bearer fixture-token');
});

test('conversation filters survive exactly one URL decode', async () => {
    const fetch = jest.fn(async () => Response.json({ _results: [] }));
    const api = new Api({ access_token: 'fixture-token', fetch });
    await api.listConversations({
        'q[statuses]': ['assigned', 'unassigned'],
        page_token: 'a+b/c==',
    });
    const query = new URL(fetch.mock.calls[0][0]).searchParams;
    expect(query.getAll('q[statuses][]')).toEqual(['assigned', 'unassigned']);
    expect(query.get('page_token')).toBe('a+b/c==');
});
