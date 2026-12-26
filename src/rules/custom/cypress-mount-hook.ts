import {ESLintUtils} from '@typescript-eslint/utils';

import {
    checkHookArguments,
    isHookCall,
    isItCall,
    isMountHookCall,
    walk
} from './utils/cypress-mount-hook-utils';

import type {TSESLint, TSESTree} from '@typescript-eslint/utils';

const createRule = ESLintUtils.RuleCreator(
    name => `https://github.com/nfqde/eslint-config-nfq/blob/master/docs/rules/${name}.md`
);

type MessageIds = 'invalidHookArgument' | 'missingHooksArgs' | 'unwrappedHook';

export const cypressMountHook = createRule<[], MessageIds>({
    defaultOptions: [],
    meta: {
        docs: {description: 'Enforce cy.mountHook/cy.mountHooks for every hook call in Cypress tests.'},
        messages: {
            invalidHookArgument: 'cy.mountHook(s) must receive a hook function or an arrow that only calls a hook.',
            missingHooksArgs: 'cy.mountHooks must receive an array of at least two hooks, then optional options.',
            unwrappedHook: 'Hook invocations must be wrapped by cy.mountHook(s).'
        },
        schema: [],
        type: 'suggestion'
    },
    name: 'cypress-mount-hook',
    /**
     * Creates the ESLint rule listener configuration for this rule. It inspects `it` blocks to find hook calls and
     * `cy.mountHook`/`cy.mountHooks` calls and reports hooks that are called outside of them and invalid arguments.
     * It returns a listener map that ESLint will invoke during traversal to perform these checks.
     *
     * @param context The ESLint rule context used for reporting and source inspection.
     * @returns The rule listener object that handles AST traversal.
     *
     * @example
     * ```tsx
     * const listeners = rule.create(context);
     * ```
     */
    create(context) {
        return {
            /**
             * Handles `CallExpression` nodes by validating `it` blocks. It walks the callback body to collect hook
             * calls and `cy.mountHook(s)` calls, checks the arguments of every mount call and reports every hook call
             * that is not the hook call of an accepted mount argument.
             *
             * @param node The call expression node currently being visited by the ESLint traversal.
             *
             * @example
             * ```tsx
             * it('counts', () => {
             *     const counter = cy.mountHook(useCounter);
             *
             *     counter().its('current').its('count').should('equal', 0);
             * });
             * ```
             */
            CallExpression(node) {
                if (!isItCall(node)) {
                    return;
                }

                const callback = node.arguments[1];

                // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
                if (!callback) {
                    return;
                }

                if (callback.type !== 'ArrowFunctionExpression' && callback.type !== 'FunctionExpression') {
                    return;
                }

                const {body} = callback;

                if (body.type !== 'BlockStatement') {
                    return;
                }

                const hookCalls: TSESTree.CallExpression[] = [];
                const mountCalls: TSESTree.CallExpression[] = [];
                const allowedHookCalls = new Set<TSESTree.CallExpression>();

                walk(body, child => {
                    if (child.type === 'CallExpression' && isHookCall(child)) {
                        hookCalls.push(child);
                    }

                    if (child.type === 'CallExpression' && isMountHookCall(child)) {
                        mountCalls.push(child);
                    }
                });

                for (const mountCall of mountCalls) {
                    const result = checkHookArguments(mountCall, {
                        invalidHookArgument: 'invalidHookArgument',
                        missingHooksArgs: 'missingHooksArgs'
                    });

                    for (const error of result.errors) {
                        context.report({
                            messageId: error.messageId,
                            node: error.node
                        });
                    }

                    for (const hookCall of result.allowedHookCalls) {
                        allowedHookCalls.add(hookCall);
                    }
                }

                for (const hookCall of hookCalls) {
                    if (!allowedHookCalls.has(hookCall)) {
                        context.report({
                            messageId: 'unwrappedHook',
                            node: hookCall
                        });
                    }
                }
            }
        } satisfies TSESLint.RuleListener;
    }
});