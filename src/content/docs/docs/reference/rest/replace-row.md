---
title: "Replace a row"
editUrl: "https://github.com/Baseveo/baseveo-rest/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Supply every column and match each primary key with an equality filter."
apiOperation: {"method":"PUT","path":"/rest/v1/{table}","response":"The affected rows.","keyless":false}
---

Replaces a whole row or creates it: an `eq` filter on each primary key column and nothing else, a body that gives every column with the same key values. Reasons: `on_conflict_without_resolution`, `missing_conflict_target`, `missing_primary_key`, `invalid_put_filter`, `incomplete_row`, `primary_key_mismatch`.

## Response

The affected rows.

Every method on a table answers with a JSON array of the rows involved.
