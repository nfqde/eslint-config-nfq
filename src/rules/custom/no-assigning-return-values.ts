import {ASTUtils, ESLintUtils} from '@typescript-eslint/utils';

import type {TSESLint, TSESTree} from '@typescript-eslint/utils';

const createRule = ESLintUtils.RuleCreator(
    name => `https://github.com/nfqde/eslint-config-nfq/blob/master/docs/rules/${name}.md`
);

const BUILT_IN_ALLOWED = ['now', 'spy', 'state', 'stub'];

type RuleOptions = [
    {
        allow?: string[];
    }
];

type MessageIds = 'unexpected';

/**
 * Finds the names of the first and the last call in a chain that starts at `cy`.
 * It walks from the outermost call down the callee objects until it reaches the root of the chain.
 * It returns null when the chain does not start at the `cy` identifier, so other objects are never reported.
 *
 * @param init The initializer of a variable declarator.
 * @returns The first and the last called property names, or null when the expression is no `cy` chain.
 *
 * @example
 * ```tsx
 * const names = getCyChainNames(declarator.init); // cy.stub().as('x') => {first: 'stub', last: 'as'}
 * ```
 */
const getCyChainNames = (init: TSESTree.Expression | null) => {
    if (init?.type !== 'CallExpression' || init.callee.type !== 'MemberExpression') {
        return null;
    }

    const last = ASTUtils.isIdentifier(init.callee.property) ? init.callee.property.name : undefined;
    let member: TSESTree.MemberExpression = init.callee;

    while (member.object.type === 'CallExpression') {
        if (member.object.callee.type !== 'MemberExpression') {
            return null;
        }

        member = member.object.callee;
    }

    if (!ASTUtils.isIdentifier(member.object) || member.object.name !== 'cy') {
        return null;
    }

    return {
        first: ASTUtils.isIdentifier(member.property) ? member.property.name : undefined,
        last
    };
};

export const noAssigningReturnValues = createRule<RuleOptions, MessageIds>({
    defaultOptions: [{allow: []}],
    meta: {
        docs: {description: 'Disallow assigning return values of `cy` calls, except configured functions.'},
        messages: {unexpected: 'Do not assign the return value of a Cypress command'},
        schema: [
            {
                additionalProperties: false,
                properties: {
                    allow: {
                        default: [],
                        items: {type: 'string'},
                        type: 'array'
                    }
                },
                type: 'object'
            }
        ],
        type: 'problem'
    },
    name: 'no-assigning-return-values',
    /**
     * Creates the rule listener set for this ESLint rule.
     * It merges the built-in allowed names (`now`, `spy`, `state`, `stub`) with the configured `allow` list.
     * It returns a listener that reports variable declarations initialised with a `cy` call chain.
     *
     * @param context The rule context used to report violations and access options.
     * @returns A rule listener object that contains callbacks for traversed nodes.
     *
     * @example
     * ```tsx
     * const listeners = noAssigningReturnValues.create(context);
     * ```
     */
    create(context) {
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        const allowed = new Set([...BUILT_IN_ALLOWED, ...(context.options[0]?.allow ?? [])]);

        /**
         * Determines whether a declarator assigns the return value of a `cy` call that is not allowed.
         * A chain is allowed when its first or its last call is on the allowed list, as in `cy.stub().as('x')`.
         *
         * @param declarator The variable declarator to inspect.
         * @returns Whether the declarator assigns a disallowed `cy` call.
         *
         * @example
         * ```tsx
         * const report = isCommandDeclaration(declarator);
         * ```
         */
        const isCommandDeclaration = (declarator: TSESTree.VariableDeclarator) => {
            const names = getCyChainNames(declarator.init);

            if (!names) {
                return false;
            }

            return !(
                (names.first !== undefined && allowed.has(names.first))
                || (names.last !== undefined && allowed.has(names.last))
            );
        };

        return {
            /**
             * Handles VariableDeclaration nodes and reports assigned `cy` call results.
             *
             * @param node The variable declaration node being visited.
             *
             * @example
             * ```tsx
             * VariableDeclaration(node);
             * ```
             */
            VariableDeclaration(node) {
                if (node.declarations.some(isCommandDeclaration)) {
                    context.report({
                        messageId: 'unexpected',
                        node
                    });
                }
            }
        } satisfies TSESLint.RuleListener;
    }
});