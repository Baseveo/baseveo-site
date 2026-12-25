---
title: "Search and sort files"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Search in a folder, sort the results and read them page by page."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const photos = baseveo.storage.from('photos');\n\nlet after: string | null = null;\ndo {\n  const { data: page, error } = await photos.listPage({\n    prefix: 'alice/',\n    search: 'été', // in the rest of the path\n    sort: 'size', // or name (default), created_at, updated_at\n    order: 'desc',\n    limit: 50, // 100 by default, 1000 at most\n    after,\n  });\n  if (error) break;\n  show(page.objects);\n  after = page.next_after; // null on the last page\n} while (after !== null);"}]}
---

`listPage` searches in a folder, sorts, and reads page by page:

The search is literal (`%` and `*` are ordinary characters); case does not count, accents do. Keep the same `prefix`, `search`, `sort` and `order` from one page to the next, or `after` is refused (`invalid_input`, `details.reason` `invalid_cursor`). A file whose size or date changes meanwhile may appear twice or not at all when sorting by it. There is no total. A server whose storage service does not have these pages yet gives `invalid_response`.

`list` stays as it was: an array by name, with `offset`.
