---
title: "Exact numbers"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Read and send numeric and bigint values as strings, without losing digits."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const id = BigInt(payment.id); // a JavaScript bigint, exact\nconst shown = Number(payment.amount).toFixed(2); // a number: fine to display, rounded beyond 15 digits\nconst total = new Decimal(payment.amount).times(3).toFixed(2); // exact, with a decimal library such as decimal.js"}]}
---

`numeric` (`decimal`) and `bigint` values arrive as strings holding every digit, from the rest API and from Realtime, with or without a schema: a JavaScript number would round an amount in a sum, and a `bigint` key beyond 2^53 (`9007199254740993` becomes `9007199254740992`). `smallint`, `integer`, `real` and `double precision` stay numbers, `null` stays `null`, and `json` and `jsonb` arrive as they are stored. `baseveo gen types` types these columns, arguments and results as strings; see [Numbers](https://github.com/Baseveo/baseveo-rest#numbers) in baseveo-rest for the rule.

Send them as strings too: `.eq('id', '9223372036854775807')`, `.insert({ amount: '19.90' })`, `rpc(refundFunction, { amount: '19.90' })`. When a schema gives the column or argument as a string, a call that holds an integer beyond 2^53 there fails with `unsafe_integer` and sends nothing, since that number has already lost digits. Without a schema, values go out as they are, unchecked.

Convert explicitly, with the precision the code needs:

Sums and totals are simplest in SQL, in a view or a function that returns them as `numeric`.

Code written when these values were JSON numbers breaks in three ways. A schema with `z.number()` for such a column now gives `invalid_response`: run `baseveo gen types` again, or write `z.string()`. Arithmetic and comparisons on the raw values (`payment.amount + 1`, `todo.id === 4`) now concatenate or compare strings: convert first. And a function that returns a `bigint`, such as one returning `count(*)`, answers a string.
