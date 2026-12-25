export {};

/**
 * Builds the repository-relative path to a fixture file used by the `require-getcy` rule tests.
 * It prefixes the given file name with the shared fixture directory so that each test case only has to name the file.
 * Each test case passes the returned path as its `filename`, so the rule sees the fixture's real location.
 *
 * @param name The fixture file name inside the `require-getcy` fixture folder, including its extension.
 * @returns The fixture path relative to the repository root.
 *
 * @example
 * ```tsx
 * const filename = fixture('valid-getcy.ts');
 * // => 'cypress/fixtures/rules/require-getcy/valid-getcy.ts'
 * ```
 */
const fixture = (name: string) => `cypress/fixtures/rules/require-getcy/${name}`;

describe('require-getcy', () => {
    it('accepts getCy usage', () => cy.runRuleTester({
        invalid: [],
        ruleName: 'require-getcy',
        valid: [
            {
                filename: fixture('valid-getcy.ts'),
                name: 'getCy'
            },
            {
                filename: fixture('valid-commands.ts'),
                name: 'getCy command definition'
            }
        ]
    }));

    it('accepts cy.get alias usage', () => cy.runRuleTester({
        invalid: [],
        ruleName: 'require-getcy',
        valid: [
            {
                filename: fixture('valid-alias.ts'),
                name: 'alias get'
            }
        ]
    }));

    it('reports cy.get usage', () => cy.runRuleTester({
        invalid: [
            {
                errors: [
                    {messageId: 'useGetCy'}
                ],
                filename: fixture('invalid-data-cy.ts'),
                name: 'data-cy selector'
            },
            {
                errors: [
                    {messageId: 'useGetCy'}
                ],
                filename: fixture('invalid-selector.ts'),
                name: 'css selector'
            }
        ],
        ruleName: 'require-getcy',
        valid: []
    }));
});