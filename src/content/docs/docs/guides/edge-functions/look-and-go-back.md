---
title: "Look and go back"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

```bash
baseveo functions logs payments --remote --follow
baseveo functions versions payments --remote
baseveo functions rollback payments --remote
```

The logs show each call that failed or wrote something, with its time, CPU and memory. They are kept 7 days. Each answer has an `X-Request-Id`, which finds the same call there. Studio has the same under **Functions**, and can try a call.

A rollback brings back the code, the access rule and the schedules of an earlier version. It keeps the secrets of today.

A function deployed from Studio is not in your repository: `baseveo functions download <name> --remote` brings it there.
