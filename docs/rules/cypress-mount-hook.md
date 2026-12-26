---
title: @nfq/cypress-mount-hook
rule_type: suggestion
---

Enforces that hooks in Cypress tests are only called through `cy.mountHook` / `cy.mountHooks` inside `it` blocks.
`cy.mountHook` and `cy.mountHooks` are synchronous functions on `cy` that mount the hooks and return a getter for their values.

## Rule Details

Every hook call (`use…`) inside an `it` callback must be the hook of a `cy.mountHook` or `cy.mountHooks` call.

Accepted forms:

```ts
cy.mountHook(useMyHook)
cy.mountHook(() => useMyHook('arg'), {observe: true})
cy.mountHooks([useA, useB])
cy.mountHooks([() => useA(), () => useB('x')], {wrapperProps: {path: '/'}})
```

- `cy.mountHook(hook, options?)` takes one hook: a hook passed by name or an arrow that only calls a hook.
- `cy.mountHooks([hooks], options?)` takes an array literal with at least two such hooks.
- The options are not checked.

Examples of **incorrect** code for this rule:

::: incorrect

```ts
it('bad', () => {
    const value = useMyHook();

    cy.wrap(value).should('exist');
});
```

```ts
it('bad', () => {
    const value = cy.mountHook(() => {
        const result = useMyHook('a');

        return result;
    });
});
```

```ts
it('bad', () => {
    const hooks = cy.mountHooks(useA, useB);
});
```

:::

Examples of **correct** code for this rule:

::: correct

```ts
it('good', () => {
    const counter = cy.mountHook(useCounter);

    counter().its('current').its('count').should('equal', 0);
    counter().its('current').invoke('increment');
    counter().its('current').its('count').should('equal', 1);
});

it('good', () => {
    const hooks = cy.mountHooks([() => useDebounce(callback, 500), () => useReducer(count => count + 1, 0)]);

    hooks().its('current').its('1').its('0').should('equal', 0);
});
```

:::