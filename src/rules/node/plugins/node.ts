const nodeProtocolMessage = 'Import Node built-ins by their plain name (crypto instead of node:crypto).';

export const nodeRules = {
    'n/callback-return': 'off',
    'n/exports-style': ['error', 'module.exports'],
    'n/file-extension-in-import': 'off',
    'n/global-require': 'off',
    'n/handle-callback-err': 'error',
    'n/hashbang': 'error',
    'n/no-callback-literal': 'error',
    'n/no-deprecated-api': 'error',
    'n/no-exports-assign': 'error',
    'n/no-extraneous-import': 'off',
    'n/no-extraneous-require': 'off',
    'n/no-missing-import': 'off',
    'n/no-missing-require': 'off',
    'n/no-mixed-requires': 'error',
    'n/no-new-require': 'error',
    'n/no-path-concat': 'error',
    'n/no-process-env': 'off',
    'n/no-process-exit': 'off',
    'n/no-restricted-import': [
        'error',
        [
            {
                message: nodeProtocolMessage,
                name: ['node:*']
            }
        ]
    ],
    'n/no-restricted-require': [
        'error',
        [
            {
                message: nodeProtocolMessage,
                name: ['node:*']
            }
        ]
    ],
    'n/no-sync': 'warn',
    'n/no-top-level-await': 'error',
    'n/no-unpublished-bin': 'off',
    'n/no-unpublished-import': 'off',
    'n/no-unpublished-require': 'off',
    'n/no-unsupported-features/es-builtins': 'error',
    'n/no-unsupported-features/es-syntax': ['error', {ignores: ['dynamicImport']}],
    'n/no-unsupported-features/node-builtins': 'error',
    'n/prefer-global/buffer': ['error', 'always'],
    'n/prefer-global/console': ['error', 'always'],
    'n/prefer-global/process': ['error', 'always'],
    'n/prefer-global/text-decoder': ['error', 'always'],
    'n/prefer-global/text-encoder': ['error', 'always'],
    'n/prefer-global/url': ['error', 'always'],
    'n/prefer-global/url-search-params': ['error', 'always'],
    'n/prefer-node-protocol': 'off',
    'n/prefer-promises/dns': 'error',
    'n/prefer-promises/fs': 'error',
    'n/process-exit-as-throw': 'error'
};