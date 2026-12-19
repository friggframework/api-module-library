const { Api } = require('../api');

// Exercise the module through Core's requester. Mocking _get here would hide
// double encoding of path components and query parameters in the transport.
function calendar() {
    const api = new Api({
        client_id: 'calendar-test',
        client_secret: 'fixture',
        redirect_uri: 'https://example.test/callback',
        access_token: 'fixture',
        scope: 'https://www.googleapis.com/auth/calendar.readonly',
    });
    const calls = [];
    api.fetch = async (input, options) => {
        const url = new URL(input);
        calls.push({ url, method: options.method });
        return new Response(JSON.stringify({ items: [] }), {
            headers: { 'content-type': 'application/json' },
        });
    };
    return { api, calls };
}

test('Calendar list preserves a continuation token across one URL decode', async () => {
    const { api, calls } = calendar();
    const pageToken = 'next+2/=%';
    await api.listCalendars({ pageToken });
    expect(calls).toHaveLength(1);
    expect(calls[0].url.searchParams.get('pageToken')).toBe(pageToken);
});

test('Calendar events encode each path segment and time boundary once', async () => {
    const { api, calls } = calendar();
    const timeMin = '2026-12-19T09:30:00+05:30';
    await api.listEvents('team@example.com', { timeMin, singleEvents: true });
    await api.getEvent('team@example.com', 'event/a+b');
    expect(calls.map(({ url, method }) => [method, url.origin, url.pathname])).toEqual([
        ['GET', 'https://www.googleapis.com', '/calendar/v3/calendars/team%40example.com/events'],
        ['GET', 'https://www.googleapis.com', '/calendar/v3/calendars/team%40example.com/events/event%2Fa%2Bb'],
    ]);
    expect(calls[0].url.searchParams.get('timeMin')).toBe(timeMin);
    expect(calls[0].url.searchParams.get('singleEvents')).toBe('true');
});
