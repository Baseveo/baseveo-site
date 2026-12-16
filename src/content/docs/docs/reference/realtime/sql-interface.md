---
title: "SQL interface"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
---

From 1.0.0, what this section lists keeps working within a major version: policies may rely on it. Anything else in the `realtime` schema is internal and may change, including the other columns of `realtime.messages`. The roles and the `baseveo.*` functions are listed in the README of `baseveo-rest`.

- The `topic` and `extension` columns of `realtime.messages`, which the policies of private channels read.
- The `baseveo_realtime` publication, to which a project adds the tables it follows.
