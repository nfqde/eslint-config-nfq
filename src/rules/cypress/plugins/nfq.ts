export const nfqPluginRules = {
    '@nfq/cypress-mount-hook': 'error',
    '@nfq/no-assigning-return-values': ['error', {allow: ['mountHook', 'mountHooks']}],
    '@nfq/require-getcy': 'warn'
};