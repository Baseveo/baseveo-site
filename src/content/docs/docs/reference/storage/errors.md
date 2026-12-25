---
title: "Errors"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
---

Error format: `{"error", "message"}`, plus optional fields that only appear when they have a value: `reason` (precise case), `parameter` (path segment, URL parameter, header or body field involved, or `body`), `position` (character of the JSON body where parsing failed, starting at 1), `expected` (accepted values) and, for a refusal from Postgres, `code` (SQLSTATE), `hint`, `table`, `column` and `constraint`. Postgres's `detail` is not returned: it quotes row values that RLS may hide.

| `error` | Status | `reason` |
| --- | --- | --- |
| `missing_identity` | 401 | |
| `invalid_input` | 400 | `invalid_bucket_id`, `invalid_object_name`, `invalid_content_type`, `content_type_not_allowed`, `invalid_mime_type`, `invalid_metadata`, `metadata_too_large`, `invalid_cache_control`, `invalid_integer`, `out_of_range`, `invalid_text`, `unknown_sort_field`, `unknown_sort_order`, `invalid_cursor`, `unexpected_parameter`, `invalid_json`, `unknown_field`, `invalid_field_type`, `check_violation`; `body_too_large` (413) |
| `invalid_signature` | 400 | none; `parameter` is `token` |
| `permission_denied` | 403 | `insufficient_privilege` (privilege or RLS policy) |
| `not_found` | 404 | none (file absent or invisible to the caller), `unknown_route` |
| `bucket_not_found` | 404 | |
| `method_not_allowed` | 405 | `expected` and the `Allow` header give the accepted methods |
| `already_exists` | 409 | `bucket_exists`, `object_exists` (send `X-Upsert: true` to replace) |
| `bucket_not_empty` | 409 | |
| `file_too_large` | 413 | |
