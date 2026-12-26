export {};

const ALLOW_HOOKS = [{allow: ['mountHook', 'mountHooks']}];

/**
 * Builds a virtual file name for an inline test case of the `no-assigning-return-values` rule.
 * Each test case gets its own name, so the parser treats every case as a separate file.
 *
 * @param name The case name without extension.
 * @returns The virtual file name.
 *
 * @example
 * ```tsx
 * const filename = file('assigned-get'); // => '__virtual__/no-assigning-return-values/assigned-get.ts'
 * ```
 */
const file = (name: string) => `__virtual__/no-assigning-return-values/${name}.ts`;

describe('no-assigning-return-values', () => {
    it('accepts the built-in allowed calls and code outside cy', () => cy.runRuleTester({
        invalid: [],
        ruleName: 'no-assigning-return-values',
        valid: [
            {
                code: "const spy = cy.spy().as('spy');",
                filename: file('spy'),
                name: 'cy.spy with alias'
            },
            {
                code: 'const stub = cy.stub();',
                filename: file('stub'),
                name: 'cy.stub'
            },
            {
                code: 'const now = cy.now();',
                filename: file('now'),
                name: 'cy.now'
            },
            {
                code: 'const state = cy.state();',
                filename: file('state'),
                name: 'cy.state'
            },
            {
                code: 'const result = other.mountHook(useHook);',
                filename: file('other-object'),
                name: 'call on another object'
            },
            {
                code: 'const value = cy;',
                filename: file('plain-cy'),
                name: 'cy itself'
            },
            {
                code: "cy.get('@values').its('current');",
                filename: file('not-assigned'),
                name: 'no assignment'
            }
        ]
    }));

    it('accepts the configured allow list', () => cy.runRuleTester({
        invalid: [],
        ruleName: 'no-assigning-return-values',
        ruleOptions: ALLOW_HOOKS,
        valid: [
            {
                code: 'const counter = cy.mountHook(useCounter);',
                filename: file('mount-hook'),
                name: 'cy.mountHook'
            },
            {
                code: 'const hooks = cy.mountHooks([useA, useB], {observe: true});',
                filename: file('mount-hooks'),
                name: 'cy.mountHooks'
            }
        ]
    }));

    it('reports assigned cy calls', () => cy.runRuleTester({
        invalid: [
            {
                code: "const button = cy.get('button');",
                errors: [{messageId: 'unexpected'}],
                filename: file('get'),
                name: 'cy.get'
            },
            {
                code: "const text = cy.getCy('title').invoke('text');",
                errors: [{messageId: 'unexpected'}],
                filename: file('chain'),
                name: 'chained command'
            },
            {
                code: 'const counter = cy.mountHook(useCounter);',
                errors: [{messageId: 'unexpected'}],
                filename: file('mount-hook-without-option'),
                name: 'cy.mountHook without the allow list'
            }
        ],
        ruleName: 'no-assigning-return-values',
        valid: []
    }));

    it('reports calls that are not on the configured allow list', () => cy.runRuleTester({
        invalid: [
            {
                code: "const button = cy.get('button');",
                errors: [{messageId: 'unexpected'}],
                filename: file('get-with-option'),
                name: 'cy.get'
            }
        ],
        ruleName: 'no-assigning-return-values',
        ruleOptions: ALLOW_HOOKS,
        valid: []
    }));
});