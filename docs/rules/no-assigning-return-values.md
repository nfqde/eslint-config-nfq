---
title: @nfq/no-assigning-return-values
rule_type: problem
---

Disallows assigning the return value of a `cy` call to a variable, like `cypress/no-assigning-return-values`, but with a configurable list of allowed functions.
Cypress commands are queued and return a chainer, not the value; assigning them leads to tests that read stale or wrong values.
Functions attached to `cy` that run synchronously (for example `cy.mountHook`) do return a value and can be allowed by name.

## Rule Details

`cy.now`, `cy.spy`, `cy.state` and `cy.stub` are always allowed, as in the Cypress rule.
A chain is allowed when its first or its last call is allowed (`cy.spy().as('spy')`).

Examples of **incorrect** code for this rule:

::: incorrect

```ts
const button = cy.get('button');
const text = cy.getCy('title').invoke('text');
```

:::

Examples of **correct** code for this rule:

::: correct

```ts
const spy = cy.spy().as('spy');

cy.getCy('title').invoke('text').should('equal', 'Hello');
```

```ts
/* eslint @nfq/no-assigning-return-values: ['error', {allow: ['mountHook', 'mountHooks']}] */
const counter = cy.mountHook(useCounter);
```

:::

## Options

```js
'@nfq/no-assigning-return-values': ['error', {allow: ['mountHook', 'mountHooks']}]
```

### `allow`

Names of `cy` functions whose return value may be assigned, in addition to the built-in ones. Default: `[]`.
The shared config allows `mountHook` and `mountHooks`.
