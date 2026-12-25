export {};

/**
 * Builds the repository-relative path to a fixture file used by the `component-single-hook` rule tests.
 * It prefixes the given file name with the shared fixture directory so that each test case only has to name the file.
 * Each test case passes the returned path as its `filename`, so the rule sees the fixture's real location.
 *
 * @param name The fixture file name inside the `component-single-hook` fixture folder, including its extension.
 * @returns The fixture path relative to the repository root.
 *
 * @example
 * ```tsx
 * const filename = fixture('valid-no-hook.tsx');
 * // => 'cypress/fixtures/rules/component-single-hook/valid-no-hook.tsx'
 * ```
 */
const fixture = (name: string) => `cypress/fixtures/rules/component-single-hook/${name}`;

describe('component-single-hook', () => {
    it('accepts components without hooks', () => cy.runRuleTester({
        invalid: [],
        ruleName: 'component-single-hook',
        valid: [
            {
                filename: fixture('valid-no-hook.tsx'),
                name: 'no hook'
            }
        ]
    }));

    it('accepts a single hook call', () => cy.runRuleTester({
        invalid: [],
        ruleName: 'component-single-hook',
        valid: [
            {
                filename: fixture('valid-one-hook.tsx'),
                name: 'one hook'
            }
        ]
    }));

    it('accepts guard clauses', () => cy.runRuleTester({
        invalid: [],
        ruleName: 'component-single-hook',
        valid: [
            {
                filename: fixture('valid-guard.tsx'),
                name: 'guard clause'
            }
        ]
    }));

    it('accepts ternary returns', () => cy.runRuleTester({
        invalid: [],
        ruleName: 'component-single-hook',
        valid: [
            {
                filename: fixture('valid-ternary.tsx'),
                name: 'ternary return'
            }
        ]
    }));

    it('accepts wrapped components', () => cy.runRuleTester({
        invalid: [],
        ruleName: 'component-single-hook',
        valid: [
            {
                filename: fixture('valid-wrapped.tsx'),
                name: 'wrapped component'
            }
        ]
    }));

    it('skips non-JSX files with uppercase functions', () => cy.runRuleTester({
        invalid: [],
        ruleName: 'component-single-hook',
        valid: [
            {
                filename: fixture('valid-non-jsx-uppercase.ts'),
                name: 'non-jsx uppercase function'
            }
        ]
    }));

    it('reports multiple hook calls', () => cy.runRuleTester({
        invalid: [
            {
                errors: [
                    {messageId: 'tooManyHooks'}
                ],
                filename: fixture('invalid-two-hooks.tsx'),
                name: 'two hooks'
            }
        ],
        ruleName: 'component-single-hook',
        valid: []
    }));

    it('reports extra statements after hook', () => cy.runRuleTester({
        invalid: [
            {
                errors: [
                    {messageId: 'invalidStatement'}
                ],
                filename: fixture('invalid-extra-const.tsx'),
                name: 'extra const'
            }
        ],
        ruleName: 'component-single-hook',
        valid: []
    }));

    it('reports extra statements without hook', () => cy.runRuleTester({
        invalid: [
            {
                errors: [
                    {messageId: 'invalidStatement'}
                ],
                filename: fixture('invalid-const-no-hook.tsx'),
                name: 'const without hook'
            }
        ],
        ruleName: 'component-single-hook',
        valid: []
    }));

    it('reports non-guard if statements', () => cy.runRuleTester({
        invalid: [
            {
                errors: [
                    {messageId: 'invalidStatement'}
                ],
                filename: fixture('invalid-non-guard-if.tsx'),
                name: 'non-guard if'
            }
        ],
        ruleName: 'component-single-hook',
        valid: []
    }));
});