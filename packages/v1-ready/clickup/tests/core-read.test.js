const { Api } = require('../api');

test('getAuthorizedTeams uses the Core requester with the injected transport', async () => {
    const payload = { teams: [] };
    const fetch = jest.fn(async () => Response.json(payload));
    const api = new Api({
        access_token: 'fixture-token',
        client_id: 'fixture-client',
        client_secret: 'fixture-secret',
        fetch,
    });
    await expect(api.getAuthorizedTeams()).resolves.toEqual(payload);
    expect(fetch).toHaveBeenCalledTimes(1);
    const [[url, init]] = fetch.mock.calls;
    expect(url).toBe('https://api.clickup.com/api/v2/team');
    expect(init.method).toBe('GET');
    const headers = new Headers(init.headers);
    expect(headers.get('authorization')).toBe('Bearer fixture-token');
});
