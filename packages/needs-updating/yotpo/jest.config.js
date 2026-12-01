module.exports = {
    coverageThreshold: {
        global: {
            statements: 13,
            branches: 0,
            functions: 1,
            lines: 13,
        },
    },
    globalSetup: './jest-setup.js',

    globalTeardown: './jest-teardown.js',

    testEnvironment: './custom-jest-env.js',
};
