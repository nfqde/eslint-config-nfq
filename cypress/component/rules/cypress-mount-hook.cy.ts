export {};

/**
 * Builds a virtual file name for an inline test case of the `cypress-mount-hook` rule.
 * Each test case gets its own name, so the parser treats every case as a separate file.
 *
 * @param name The case name without extension.
 * @returns The virtual file name.
 *
 * @example
 * ```tsx
 * const filename = file('unwrapped'); // => '__virtual__/cypress-mount-hook/unwrapped.tsx'
 * ```
 */
const file = (name: string) => `__virtual__/cypress-mount-hook/${name}.tsx`;

/**
 * Wraps test code in an `it` block, because the rule only checks the bodies of `it` callbacks.
 *
 * @param code The statements of the test body.
 * @returns The test source with the statements inside an `it` block.
 *
 * @example
 * ```tsx
 * const source = inIt('const counter = cy.mountHook(useCounter);');
 * ```
 */
const inIt = (code: string) => `it('test', () => {\n${code}\n});\n`;

describe('cypress-mount-hook', () => {
    it('accepts cy.mountHook with a hook or an arrow that only calls a hook', () => cy.runRuleTester({
        invalid: [],
        ruleName: 'cypress-mount-hook',
        valid: [
            {
                code: inIt("const counter = cy.mountHook(useCounter);\ncounter().its('current').its('count').should('equal', 0);"),
                filename: file('valid-hook-name'),
                name: 'hook passed by name'
            },
            {
                code: inIt('const field = cy.mountHook(() => useField(\'email\'), {observe: true, wrapper: hookElement => <Form id="contact">{hookElement}</Form>});'),
                filename: file('valid-arrow-options'),
                name: 'arrow with arguments and options'
            },
            {
                code: inIt('const value = cy.mountHook(() => {\n    return useValue(1);\n});'),
                filename: file('valid-arrow-return'),
                name: 'arrow with a single return'
            },
            {
                code: "const value = useOutside();\n\ndescribe('suite', () => {});\n",
                filename: file('valid-outside-it'),
                name: 'hook call outside an it block'
            }
        ]
    }));

    it('accepts cy.mountHooks with an array of hooks', () => cy.runRuleTester({
        invalid: [],
        ruleName: 'cypress-mount-hook',
        valid: [
            {
                code: inIt('const hooks = cy.mountHooks([\n    () => useDebounce(func, 500),\n    () => useReducer((count: number) => count + 1, 0)\n]);'),
                filename: file('valid-hooks-arrows'),
                name: 'arrows'
            },
            {
                code: inIt('const hooks = cy.mountHooks([useTooltipService, useTooltipServiceData], {observe: true});'),
                filename: file('valid-hooks-names-options'),
                name: 'hooks by name with options'
            }
        ]
    }));

    it('reports hook calls outside cy.mountHook(s)', () => cy.runRuleTester({
        invalid: [
            {
                code: inIt("const value = useMyHook('a');\ncy.wrap(value).should('exist');"),
                errors: [{messageId: 'unwrappedHook'}],
                filename: file('unwrapped'),
                name: 'hook called in the test body'
            },
            {
                code: inIt('const counter = cy.mountHook(useCounter);\ncounter().then(() => useOther());'),
                errors: [{messageId: 'unwrappedHook'}],
                filename: file('unwrapped-in-then'),
                name: 'hook called in a then callback'
            }
        ],
        ruleName: 'cypress-mount-hook',
        valid: []
    }));

    it('reports invalid cy.mountHook arguments', () => cy.runRuleTester({
        invalid: [
            {
                code: inIt("const value = cy.mountHook(() => {\n    const result = useMyHook('a');\n\n    return result;\n});"),
                errors: [{messageId: 'invalidHookArgument'}, {messageId: 'unwrappedHook'}],
                filename: file('arrow-with-statements'),
                name: 'arrow with more than a hook call'
            },
            {
                code: inIt('const value = cy.mountHook(counter);'),
                errors: [{messageId: 'invalidHookArgument'}],
                filename: file('not-a-hook'),
                name: 'identifier that is not a hook'
            },
            {
                code: inIt('const value = cy.mountHook();'),
                errors: [{messageId: 'invalidHookArgument'}],
                filename: file('no-argument'),
                name: 'no argument'
            },
            {
                code: inIt('const value = cy.mountHook(useCounter, {}, extra);'),
                errors: [{messageId: 'invalidHookArgument'}],
                filename: file('too-many-arguments'),
                name: 'more than hook and options'
            }
        ],
        ruleName: 'cypress-mount-hook',
        valid: []
    }));

    it('reports invalid cy.mountHooks arguments', () => cy.runRuleTester({
        invalid: [
            {
                code: inIt('const hooks = cy.mountHooks(useA, useB);'),
                errors: [{messageId: 'missingHooksArgs'}],
                filename: file('hooks-without-array'),
                name: 'hooks as separate arguments (the old command form)'
            },
            {
                code: inIt('const hooks = cy.mountHooks([useA]);'),
                errors: [{messageId: 'missingHooksArgs'}],
                filename: file('hooks-one'),
                name: 'array with one hook'
            },
            {
                code: inIt('const hooks = cy.mountHooks([() => {\n    const value = useA();\n\n    return value;\n}, useB]);'),
                errors: [{messageId: 'invalidHookArgument'}, {messageId: 'unwrappedHook'}],
                filename: file('hooks-invalid-element'),
                name: 'arrow with more than a hook call'
            },
            {
                code: inIt('const hooks = cy.mountHooks([...others, useB]);'),
                errors: [{messageId: 'invalidHookArgument'}],
                filename: file('hooks-spread'),
                name: 'spread element'
            }
        ],
        ruleName: 'cypress-mount-hook',
        valid: []
    }));
});