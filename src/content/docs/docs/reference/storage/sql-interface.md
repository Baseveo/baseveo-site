---
title: "SQL interface"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
---

From 1.0.0, what this section lists keeps working within a major version: policies and queries may rely on it. Anything else in the `storage` schema is internal and may change. The roles and the `baseveo.*` functions are listed in the README of `baseveo-rest`.

- The columns of `storage.objects` that policies read: `bucket_id`, `name`, `owner`, `size`, `content_type`, `user_metadata`, `cache_control`, `created_at` and `updated_at`. `file_id` is internal.
- The columns of `storage.buckets`: `id`, `public`, `file_size_limit`, `allowed_mime_types`, `created_at` and `updated_at`.
- The functions `storage.foldername(name)`, `storage.filename(name)` and `storage.extension(name)`.
