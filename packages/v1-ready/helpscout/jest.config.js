module.exports = {
    coverageThreshold: {
        global: {
            statements: 85,
            branches: 85,
            functions: 85,
            lines: 85,
        },
    },
    globalSetup: './jest-setup.js',

    globalTeardown: './jest-teardown.js',
};
