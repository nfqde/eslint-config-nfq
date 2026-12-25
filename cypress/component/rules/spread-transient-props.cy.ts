export {};

/**
 * Builds the repository-relative path to a fixture file used by the `spread-transient-props` rule tests.
 * It prefixes the given file name with the shared fixture directory so that each test case only has to name the file.
 * Each test case passes the returned path as its `filename`, so the rule sees the fixture's real location.
 *
 * @param name The fixture file name inside the `spread-transient-props` fixture folder, including its extension.
 * @returns The fixture path relative to the repository root.
 *
 * @example
 * ```tsx
 * const filename = fixture('valid-spread.ts');
 * // => 'cypress/fixtures/rules/spread-transient-props/valid-spread.ts'
 * ```
 */
const fixture = (name: string) => `cypress/fixtures/rules/spread-transient-props/${name}`;

describe('spread-transient-props', () => {
    it('accepts spread transient and object literal options', () => cy.runRuleTester({
        invalid: [],
        ruleName: 'spread-transient-props',
        valid: [
            {
                filename: fixture('valid-spread.ts'),
                name: 'spread transient'
            },
            {
                filename: fixture('valid-object-literal.ts'),
                name: 'object literal options'
            },
            {
                filename: fixture('valid-unrelated.ts'),
                name: 'single argument and unrelated calls'
            }
        ]
    }));

    it('reports and fixes bare transient identifier', () => cy.runRuleTester({
        invalid: [
            {
                errors: [
                    {messageId: 'spreadTransient'}
                ],
                filename: fixture('invalid-identifier.ts'),
                name: 'bare transient identifier',
                output: '// @ts-nocheck\nconst TableRow = styled(\'tr\', {...transient})``;\n'
            }
        ],
        ruleName: 'spread-transient-props',
        valid: []
    }));
});