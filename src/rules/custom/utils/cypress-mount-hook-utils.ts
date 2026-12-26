import {ASTUtils} from '@typescript-eslint/utils';

import {unwrapExpression} from './expression-utils';
import {isHookCallee} from './hook-utils';

import type {TSESTree} from '@typescript-eslint/utils';

export type HookArgCheck<MessageId extends string> = {
    allowedHookCalls: Set<TSESTree.CallExpression>;
    errors: {messageId: MessageId; node: TSESTree.Node}[];
};

/**
 * Determines whether a call expression represents a hook call by inspecting its callee.
 * It unwraps the callee expression before checking to ensure nested expressions are handled.
 * This is used to simplify hook detection logic throughout the rule utilities.
 *
 * @param node The call expression to evaluate.
 * @returns Whether the call expression resolves to a hook callee.
 *
 * @example
 * ```tsx
 * const isHook = isHookCall(callExpression);
 * ```
 */
export const isHookCall = (node: TSESTree.CallExpression): boolean => isHookCallee(unwrapExpression(node.callee));

/**
 * Checks whether a call expression matches a Cypress command on the `cy` object.
 * It unwraps the callee to handle nested expressions and verifies both the object and property names.
 * This helps enforce command-specific validations in the rule set.
 *
 * @param node    The call expression to inspect.
 * @param command The Cypress command name to match.
 * @returns Whether the call expression is a `cy.<command>` call.
 *
 * @example
 * ```tsx
 * const isMount = isCyCommandCall(callExpression, 'mount');
 * ```
 */
export const isCyCommandCall = (node: TSESTree.CallExpression, command: string): boolean => {
    const callee = unwrapExpression(node.callee);

    if (callee.type !== 'MemberExpression') {
        return false;
    }

    const object = unwrapExpression(callee.object);

    return ASTUtils.isIdentifier(object)
        && object.name === 'cy'
        && ASTUtils.isIdentifier(callee.property)
        && callee.property.name === command;
};

/**
 * Determines whether a call expression represents a Cypress mount hook invocation.
 * It checks both the singular and plural command names to cover supported API variants.
 * This helper centralizes the logic so other utilities can rely on a consistent predicate.
 *
 * @param node The call expression to inspect.
 * @returns Whether the call expression is a mount hook command call.
 *
 * @example
 * ```tsx
 * const isMountHook = isMountHookCall(callExpression);
 * ```
 */
export const isMountHookCall = (node: TSESTree.CallExpression): boolean => (
    isCyCommandCall(node, 'mountHook') || isCyCommandCall(node, 'mountHooks')
);

/**
 * Extracts a hook call expression from an arrow function body when possible.
 * It supports concise bodies and single return statements within block bodies.
 * This helper ensures only valid hook calls are returned while everything else resolves to null.
 *
 * @param node The arrow function expression to inspect.
 * @returns The hook call expression when found, otherwise null.
 *
 * @remarks
 * This utility only accepts arrow functions and enforces a narrow shape for safe extraction.
 *
 * @example
 * ```tsx
 * const hookCall = getHookCallFromArrow(arrowFunction);
 * ```
 */
export const getHookCallFromArrow = (node: TSESTree.ArrowFunctionExpression) => {
    if (node.expression && node.body.type === 'CallExpression') {
        return isHookCall(node.body) ? node.body : null;
    }

    if (node.body.type !== 'BlockStatement') {
        return null;
    }

    if (node.body.body.length !== 1) {
        return null;
    }

    const [statement] = node.body.body;

    if (statement.type !== 'ReturnStatement' || !statement.argument) {
        return null;
    }

    return statement.argument.type === 'CallExpression' && isHookCall(statement.argument)
        ? statement.argument
        : null;
};

/**
 * Checks one hook argument of `cy.mountHook` or one array element of `cy.mountHooks`.
 * A hook passed by name (`useCounter`) or an arrow that only calls a hook (`() => useCounter(1)`) is accepted.
 * It returns the hook call of an accepted arrow, so the rule does not report it as unwrapped, or null for an invalid argument.
 *
 * @param arg The argument or array element to check.
 * @returns `{hookCall}` for an accepted argument (`hookCall` is null for a hook passed by name), or null when invalid.
 *
 * @example
 * ```tsx
 * const checked = checkHookArgument(node.arguments[0]);
 * ```
 */
const checkHookArgument = (arg: TSESTree.CallExpressionArgument | TSESTree.Expression | null) => {
    if (arg?.type === 'Identifier') {
        return arg.name.startsWith('use') ? {hookCall: null} : null;
    }

    if (arg?.type === 'ArrowFunctionExpression') {
        const hookCall = getHookCallFromArrow(arg);

        return hookCall ? {hookCall} : null;
    }

    return null;
};

/**
 * Validates the arguments of a `cy.mountHook` or `cy.mountHooks` call and reports any rule violations that are detected.
 * `cy.mountHook(hook, options?)` takes one hook and optional options; `cy.mountHooks([hooks], options?)` takes an array
 * literal with at least two hooks and optional options. Every hook must be a hook passed by name or an arrow that only
 * calls a hook. It also collects the accepted hook calls so the rule does not report them as unwrapped hooks.
 *
 * @param node                           The call expression whose arguments are validated for mount hook usage.
 * @param messageIds                     The message identifiers used for reporting invalid or missing arguments.
 * @param messageIds.invalidHookArgument The message ID for reporting invalid hook arguments.
 * @param messageIds.missingHooksArgs    The message ID for reporting a `cy.mountHooks` call without an array of at least two hooks.
 * @returns The collected allowed hook calls along with any validation errors.
 *
 * @example
 * ```tsx
 * const result = checkHookArguments(callExpression, {
 *   invalidHookArgument: 'invalidHookArgument',
 *   missingHooksArgs: 'missingHooksArgs'
 * });
 * ```
 */
export const checkHookArguments = <MessageId extends string>(
    node: TSESTree.CallExpression,
    messageIds: {invalidHookArgument: MessageId; missingHooksArgs: MessageId}
): HookArgCheck<MessageId> => {
    const allowedHookCalls = new Set<TSESTree.CallExpression>();
    const errors: {messageId: MessageId; node: TSESTree.Node}[] = [];
    // eslint-disable-next-line @nfq/no-magic-numbers
    const hasTooManyArguments = node.arguments.length > 2;
    const [first] = node.arguments as (TSESTree.CallExpressionArgument | undefined)[];
    /**
     * Checks one hook argument and records its error or its accepted hook call.
     *
     * @param arg    The argument or array element to check.
     * @param report The node the error is reported on.
     *
     * @example
     * ```tsx
     * accept(first, first);
     * ```
     */
    const accept = (arg: TSESTree.CallExpressionArgument | TSESTree.Expression | null, report: TSESTree.Node) => {
        const checked = checkHookArgument(arg);

        if (!checked) {
            errors.push({
                messageId: messageIds.invalidHookArgument,
                node: report
            });
        } else if (checked.hookCall) {
            allowedHookCalls.add(checked.hookCall);
        }
    };

    if (!isCyCommandCall(node, 'mountHooks')) {
        if (!first || hasTooManyArguments) {
            errors.push({
                messageId: messageIds.invalidHookArgument,
                node
            });
        }

        if (first) {
            accept(first, first);
        }

        return {
            allowedHookCalls,
            errors
        };
    }

    // eslint-disable-next-line @nfq/no-magic-numbers
    if (first?.type !== 'ArrayExpression' || first.elements.length < 2 || hasTooManyArguments) {
        errors.push({
            messageId: messageIds.missingHooksArgs,
            node
        });
    }

    if (first?.type === 'ArrayExpression') {
        for (const element of first.elements) {
            if (element?.type === 'SpreadElement') {
                errors.push({
                    messageId: messageIds.invalidHookArgument,
                    node: element
                });
            } else {
                accept(element, element ?? first);
            }
        }
    }

    return {
        allowedHookCalls,
        errors
    };
};

/**
 * Performs a depth-first traversal of an AST node and all of its descendants.
 * The traversal is iterative and uses a stack to avoid recursion limits while still visiting every reachable child
 * node. The visitor callback is invoked for each node encountered, and the traversal skips parent references to prevent
 * cycles.
 *
 * @param node    The root AST node to start walking from.
 * @param visitor The callback invoked for each visited AST node.
 *
 * @remarks
 * This helper treats any object with a `type` property as a node and walks arrays of nodes as well.
 * It intentionally skips the `parent` property to avoid infinite loops. The traversal order is depth-first but
 * not guaranteed to be stable for sibling ordering.
 *
 * @example
 * ```tsx
 * walk(rootNode, child => {
 *   if (child.type === 'CallExpression') {
 *     // handle call expressions
 *   }
 * });
 * ```
 */
export const walk = (node: TSESTree.Node, visitor: (child: TSESTree.Node) => void) => {
    const stack: TSESTree.Node[] = [node];

    while (stack.length) {
        const current = stack.pop()!;

        visitor(current);

        for (const key of Object.keys(current) as (keyof TSESTree.Node)[]) {
            if (key === 'parent') {
                continue;
            }

            const value = current[key];

            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            if (!value || typeof value !== 'object') {
                continue;
            }

            if (Array.isArray(value)) {
                for (const item of value) {
                    if (item && typeof item === 'object' && 'type' in item) {
                        stack.push(item);
                    }
                }
            } else if ('type' in value) {
                stack.push(value as unknown as TSESTree.Node);
            }
        }
    }
};

/**
 * Determines whether a call expression represents a test `it` invocation. This includes direct `it(...)` calls as
 * well as `it.only(...)` and `it.skip(...)` variants. It unwraps the callee to handle nested expressions and returns
 * a boolean predicate for downstream rule logic.
 *
 * @param node The call expression to inspect.
 * @returns True when the call expression targets `it`, `it.only`, or `it.skip`; otherwise false.
 *
 * @remarks
 * This helper only inspects the immediate callee shape and does not validate arguments.
 *
 * @example
 * ```tsx
 * const isTestCall = isItCall(callExpression);
 * ```
 */
export const isItCall = (node: TSESTree.CallExpression): boolean => {
    const callee = unwrapExpression(node.callee);

    if (ASTUtils.isIdentifier(callee)) {
        return callee.name === 'it';
    }

    if (callee.type !== 'MemberExpression' || !ASTUtils.isIdentifier(callee.object)) {
        return false;
    }

    return callee.object.name === 'it'
        && ASTUtils.isIdentifier(callee.property)
        && (callee.property.name === 'only' || callee.property.name === 'skip');
};