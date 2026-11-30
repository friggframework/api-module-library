const { Config } = require('../index');

describe('Attio module exports', () => {
    it('exposes the Attio logomark as Config.logoUrl', () => {
        expect(Config.logoUrl).toBe(
            'https://attio.com/brand/v2/attio-logomark.svg'
        );
    });
});
