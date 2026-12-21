---
layout: "../../../layouts/BlogArticle.astro"
title: "Factory Functions and Pure Functions Reduce Bug Surface Area"
description: "Separating pure state transitions from factory orchestration shrinks bug surface area, eliminates race conditions, and keeps logic framework-free."
pubDate: "2026-12-10"
createdDate: "2026-12-10"
status: "published"
published: "2026-12-10"
readTime: 7
tags: ["Clean Code", "Software Architecture", "React", "TS", "Code Review"]
categories: ["Technology"]
---

A pull request adds a feature: shoppers can add products to a basket from a
catalogue page, with **optimistic** updates so the interface feels instant. The
code is typical React. State lives in a hook, async calls live in the event
handler, business rules live inline. A junior might write it. A senior might too.
On the face of it, it's fine. The happy path works.

> Prefer
> [the interactive demo](/blog/2026-12-10-factory-functions-pure-functions/demo/)?
> Race two requests, force a failure, and download sources.

Here is the hook at the centre of it, as submitted:

```ts
import { useState } from "react";
import { addToBasket } from "../api";

export function useBasket() {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function add(productId: string) {
    if (pendingIds.includes(productId)) return;
    if ((quantities[productId] ?? 0) > 99) return;

    // Remember the current quantities so we can restore them if the
    // server rejects the addition.
    const previousQuantities = quantities;

    setQuantities({
      ...quantities,
      [productId]: (quantities[productId] ?? 0) + 1,
    });
    setPendingIds((prev) => [...prev, productId]);
    setError(null);

    try {
      await addToBasket(productId);
      // The quantity is already shown optimistically, so there is
      // nothing else to do once the server confirms.
    } catch {
      setQuantities(previousQuantities);
      setError("Could not add this product. Please try again.");
    } finally {
      setPendingIds((prev) => prev.filter((id) => id !== productId));
    }
  }

  return { quantities, pendingIds, error, add };
}
```

## It's hiding two bugs

### 1. The badge counts keys, not units

The badge component receives that `quantities` map and counts its keys. Two
bananas and one milk are two keys, so the badge renders **"2" instead of "3"**:

```ts
const itemCount = Object.keys(quantities).length;
```

### 2. The rollback restores a stale snapshot

When a request fails, the `catch` block restores `previousQuantities`, the
snapshot taken before the optimistic update.

> With two adds in flight, the first failure, **returning late**, wipes the
> second product's confirmed quantity.

**The client and the server disagree, silently.**

The bugs are _symptoms_. It might seem that a good review should catch these,
however the way the code is written requires the developer to mentally trace
every possible path to ensure there are none. That's unnecessary cognitive load.

That's a setup for failure.

It's a **large bug surface area**. One that can easily be reduced. The
techniques were already known but I believe AI makes it easier to write this
kind of code on a daily basis. In the past it was harder to make that case. When
suggesting refactoring a component like this, it's easy to get pushback:

> Does it work? Yes? Then let's move on.

A developer would fix the above bugs if/when found and move on. Arguing to
restructure the code when there are deadlines was a tough sell.

What's my suggestion? Two simple patterns from **Functional programming** shrink
that surface: pure functions and factory functions. Most teams underuse them.
With AI I think we ought to double down on these. They allow for much more
contained unit testing where requirements can also be written as code with TDD.

## Separate the concerns the state was conflating

The rollback bug existed because one `quantities` map represented two things:
the displayed quantity (optimistic, unconfirmed) and the confirmed quantity
(server truth). "Undo this request" has no clean meaning when both live in the
same object.

Separate them into two maps, both keyed by product id: `confirmed` holds server
truth, `pending` holds in-flight optimistic deltas. The failure path then stops
restoring anything:

```ts
type BasketState = {
  confirmed: Record<string, number>; // server truth
  pending: Record<string, number>; // in-flight optimistic deltas
  error: string | null;
};

const emptyBasket = (): BasketState => ({
  confirmed: {},
  pending: {},
  error: null,
});
const MAX_QTY = 99;
```

Every change to the basket is one of three transitions, each a small pure
function. The optimistic add records a delta and clears any previous error:

```ts
const addOptimistic = (state: BasketState, productId: string): BasketState => ({
  ...state,
  error: null,
  pending: {
    ...state.pending,
    [productId]: (state.pending[productId] ?? 0) + 1,
  },
});
```

Confirmation replaces the in-flight delta with the server's answer.
`confirmedQty` is the server's authoritative **total** for that product. One
confirmation releases exactly one delta. Two rapid clicks on the same product
keep the second delta visible until its own response arrives:

```ts
const releasePending = (pending: Record<string, number>, productId: string) => {
  const next = { ...pending };
  const remaining = (next[productId] ?? 0) - 1;
  if (remaining <= 0) delete next[productId];
  else next[productId] = remaining;
  return next;
};

const confirmAdd = (
  state: BasketState,
  productId: string,
  confirmedQty: number,
): BasketState => ({
  ...state,
  confirmed: { ...state.confirmed, [productId]: confirmedQty },
  pending: releasePending(state.pending, productId),
});
```

Rejection releases one delta and records the error. Confirmed quantities are
never at risk, so there is nothing to restore:

```ts
const failAdd = (state: BasketState, productId: string): BasketState => ({
  ...state,
  error: "Could not add this product. Please try again.",
  pending: releasePending(state.pending, productId),
});
```

Four read helpers answer the questions the UI actually asks. None of them
mutate anything:

```ts
const displayedQuantity = (state: BasketState, productId: string) =>
  (state.confirmed[productId] ?? 0) + (state.pending[productId] ?? 0);

const totalItems = (state: BasketState) =>
  Object.keys({ ...state.confirmed, ...state.pending })
    .reduce((total, id) => total + displayedQuantity(state, id), 0);

const canAdd = (state: BasketState, productId: string) =>
  displayedQuantity(state, productId) < MAX_QTY;

const pendingIds = (state: BasketState) => Object.keys(state.pending);
```

`displayedQuantity` is the unit count for one product, `totalItems` is the badge
total (two bananas and one milk now count as **three**, not two), `canAdd` is
the quantity cap, and `pendingIds` is what the spinner needs. The original guard
was `> 99`, which still let a basket at 99 grow to 100; asking `canAdd` directly
removes that off-by-one.

No snapshot to restore, so nothing to wipe. The race condition doesn't get
patched; it becomes **unrepresentable**.

## Make the transitions pure, then wrap them in a factory

The transitions are pure: state in, new state out. _No React, no timers, no side
effects_. That makes them **testable**, including the interleaving that used to
corrupt the UI:

```ts
it("preserves other products when one add fails after another succeeds", () => {
  let state = emptyBasket();
  state = addOptimistic(state, "yoghurt");
  state = addOptimistic(state, "bananas");
  state = confirmAdd(state, "bananas", 1);
  state = failAdd(state, "yoghurt");
  expect(displayedQuantity(state, "bananas")).toBe(1);
  expect(state.error).toBe("Could not add this product. Please try again.");
});

it("keeps both deltas when two adds for one product resolve out of order", () => {
  let state = emptyBasket();
  state = addOptimistic(state, "bananas");
  state = addOptimistic(state, "bananas");
  state = confirmAdd(state, "bananas", 1);
  expect(displayedQuantity(state, "bananas")).toBe(2);
  state = confirmAdd(state, "bananas", 2);
  expect(displayedQuantity(state, "bananas")).toBe(2);
});
```

A _factory function_ ties the pure transitions to the outside world without
letting them leak into the logic. But it should not rebuild what React already
provides. `useState` already holds state and re-renders on change, and its
functional form, `setState(transition)`, already means _apply this pure function
to the latest state_. That leaves the factory a small job: apply transitions,
under names that say what happened, and nothing else:

```ts
// A transition: pure function from state to state.
type Transition = (state: BasketState) => BasketState;

// One job: apply transitions. No async, no network, no state holding.
export function createBasketController(
  apply: (transition: Transition) => void,
) {
  return {
    addPending: (productId: string) =>
      apply((s) => addOptimistic(s, productId)),

    addConfirmed: (productId: string, confirmedQty: number) =>
      apply((s) => confirmAdd(s, productId, confirmedQty)),

    addFailed: (productId: string) => apply((s) => failAdd(s, productId)),
  };
}

type BasketController = ReturnType<typeof createBasketController>;
type BasketApi = { addToBasket(productId: string): Promise<number> };
```

Why does the controller take a function rather than the current state? Because a
transition is a _description_ of a change, and applying it is somebody else's
job. The controller never reads state, so it can never hold a stale copy:
whoever implements `apply` guarantees _latest state plus pure function_, which
is exactly what React's functional `setState` already does. And `apply` is the
test seam: in a test it is a log, and a scenario is simply the sequence of
transitions it received.

The controller is synchronous from top to bottom: no React, no fake timers, no
mocking `await`. And because React
[queues functional updates](https://react.dev/learn/queueing-a-series-of-state-updates),
two adds in flight each land on the latest state: the interleaving guarantee,
for free.

The orchestration gets the same treatment one level up. Its dependencies, the
api call and the controller, are injected, so it is a factory too:

```ts
// The orchestration: sequence the controller around the api call.
// Both dependencies are injected, so both are fakes in a test.
export function createBasketAdd(controller: BasketController, api: BasketApi) {
  return async (productId: string) => {
    controller.addPending(productId);

    try {
      const confirmedQty = await api.addToBasket(productId);
      controller.addConfirmed(productId, confirmedQty);
    } catch {
      controller.addFailed(productId);
    }
  };
}
```

Both paths are testable without React. Here is the rejection path as a log
assertion, with no DOM, no timers, and no mocked network:

```ts
it("falls back to a failure when the server rejects", async () => {
  const applied: string[] = [];
  const controller = {
    addPending: () => applied.push("addPending"),
    addConfirmed: () => applied.push("addConfirmed"),
    addFailed: () => applied.push("addFailed"),
  };
  const api = {
    addToBasket: async () => {
      throw new Error("network down");
    },
  };

  await createBasketAdd(controller, api)("bananas");

  expect(applied).toEqual(["addPending", "addFailed"]);
});
```

Back in React, the hook is the only layer that knows the framework. It memoises
the two factories so their identities stay stable, then wires them to `useState`
and the real api:

```ts
import { useMemo, useState } from "react";
import { addToBasket } from "../api";

const api: BasketApi = { addToBasket };

export function useBasket() {
  const [state, setState] = useState<BasketState>(emptyBasket);
  const controller = useMemo(() => createBasketController(setState), []);
  const add = useMemo(() => createBasketAdd(controller, api), [controller]);

  return {
    state,
    add,
    error: state.error,
    pendingIds: pendingIds(state),
    canAdd: (productId: string) => canAdd(state, productId),
  };
}
```

The `useMemo` calls are not micro-optimisation. The hook would work without
them, but every render would hand out fresh `add` identities, and anything that
compares references (an effect's dependency array, a memoised child) would
churn. Since `setState` is stable across renders, memoising gives `controller`
and `add` stable identities for the component's lifetime.

Every layer is now testable on its own terms: transitions against values, the
controller against a log, the orchestration against a fake api. The hook is the
only React-specific code left, and it contains no logic at all. **Business rules
live in pure functions. Orchestration is a factory with injected dependencies.
State holding lives in `useState`.** Each part has a small bug surface, and the
pure part has zero.

The boundaries, drawn. React and the server are _outside actors_: every arrow
points inward, and nothing in the core points out.

![Architecture boundary diagram showing React and Server as outside actors pointing inward to Core business logic](./architecture-boundaries.svg)

The transitions are pure functions, the controller and the orchestration are
factories with injected dependencies, and the hook is wiring. That is what makes
the eventual framework migration a **lift-and-shift of files that already pass
their tests**, not a rewrite.

Every idea here is also runnable:
[the interactive demo](/blog/2026-12-10-factory-functions-pure-functions/demo/)
races two requests, force-fails a response, shows the transitions and charts
live, and lets you download the tested source.

## What to ask for in the PR

The review that spotted the two bugs can ask for three concrete things:

1. **Can server truth and optimistic deltas live in separate state?** The
   rollback bug depends on one object doing two jobs.
2. **Can the transition rules be tested without mounting React?** If "one add
   fails after another succeeds" needs a DOM, the rule is hiding in the
   framework.
3. **Can the async orchestration take its dependencies as arguments?** Then the
   failure path is a log assertion, not a network mock.

These are shape requests, not style nitpicks. Each one moves a bug class out of
the code.

## What this changes

Three practical consequences:

1. **Business rules become testable without the framework.** The badge
   calculation, the quantity cap, the rollback semantics: each becomes a pure
   function with a test that encodes the requirement, not the implementation.

   A test that asserts `Object.keys(quantities).length === 2` would pass against
   the buggy code and encode the bug as correct. **The test has to ask the right
   question.**

2. **Invalid states become unrepresentable.** When confirmed and pending are
   separate, "restore a stale snapshot" stops being an option. The bug class
   disappears **by construction**, not by vigilance.

3. **The framework becomes swappable.** The logic doesn't import React. Upgrade
   React, swap to Vue, move to a server component: the transitions, the
   controller, and the orchestration, with their tests, don't change. It's the
   same core/shell boundary I described in
   [Narrative Coding & Decoupling Logic from Framework](/blog/2026-06-16-narrative-code/).
   Logic that can't be touched by framework churn can't be broken by it.

## The complete picture

The complete replacement for the original hook, in one block. It keeps every
requirement: badge, cap, error, and pending state. Comments appear only where a
name does not speak for itself:

```ts
import { useMemo, useState } from "react";
import { addToBasket } from "../api";

type BasketState = {
  confirmed: Record<string, number>; // server truth
  pending: Record<string, number>; // in-flight optimistic deltas
  error: string | null;
};

const emptyBasket = (): BasketState => ({
  confirmed: {},
  pending: {},
  error: null,
});
const MAX_QTY = 99;

const displayedQuantity = (state: BasketState, productId: string) =>
  (state.confirmed[productId] ?? 0) + (state.pending[productId] ?? 0);

const totalItems = (state: BasketState) =>
  Object.keys({ ...state.confirmed, ...state.pending })
    .reduce((total, id) => total + displayedQuantity(state, id), 0);

const canAdd = (state: BasketState, productId: string) =>
  displayedQuantity(state, productId) < MAX_QTY;

const pendingIds = (state: BasketState) => Object.keys(state.pending);

const addOptimistic = (state: BasketState, productId: string): BasketState => ({
  ...state,
  error: null,
  pending: {
    ...state.pending,
    [productId]: (state.pending[productId] ?? 0) + 1,
  },
});

const releasePending = (pending: Record<string, number>, productId: string) => {
  const next = { ...pending };
  const remaining = (next[productId] ?? 0) - 1;
  if (remaining <= 0) delete next[productId];
  else next[productId] = remaining;
  return next;
};

const confirmAdd = (
  state: BasketState,
  productId: string,
  confirmedQty: number,
): BasketState => ({
  ...state,
  confirmed: { ...state.confirmed, [productId]: confirmedQty },
  pending: releasePending(state.pending, productId),
});

const failAdd = (state: BasketState, productId: string): BasketState => ({
  ...state,
  error: "Could not add this product. Please try again.",
  pending: releasePending(state.pending, productId),
});

// A transition: pure function from state to state.
type Transition = (state: BasketState) => BasketState;

// One job: apply transitions. No async, no network, no state holding.
export function createBasketController(
  apply: (transition: Transition) => void,
) {
  return {
    addPending: (productId: string) =>
      apply((s) => addOptimistic(s, productId)),

    addConfirmed: (productId: string, confirmedQty: number) =>
      apply((s) => confirmAdd(s, productId, confirmedQty)),

    addFailed: (productId: string) => apply((s) => failAdd(s, productId)),
  };
}

type BasketController = ReturnType<typeof createBasketController>;
type BasketApi = { addToBasket(productId: string): Promise<number> };
const api: BasketApi = { addToBasket };

// The orchestration: sequence the controller around the api call.
export function createBasketAdd(controller: BasketController, api: BasketApi) {
  return async (productId: string) => {
    controller.addPending(productId);

    try {
      const confirmedQty = await api.addToBasket(productId);
      controller.addConfirmed(productId, confirmedQty);
    } catch {
      controller.addFailed(productId);
    }
  };
}

// The hook is wiring: React owns state holding, the factories own the logic.
export function useBasket() {
  const [state, setState] = useState<BasketState>(emptyBasket);
  const controller = useMemo(() => createBasketController(setState), []);
  const add = useMemo(() => createBasketAdd(controller, api), [controller]);

  return {
    state,
    add,
    error: state.error,
    pendingIds: pendingIds(state),
    canAdd: (productId: string) => canAdd(state, productId),
  };
}
```

> **The bug surface is a property of the code shape, not the reviewer's
> vigilance. Pure functions and factory functions are how you shrink it.**
