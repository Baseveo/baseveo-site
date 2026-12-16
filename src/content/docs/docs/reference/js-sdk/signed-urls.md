---
title: "Signed URLs"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Share temporary download or upload access to a file."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const photos = baseveo.storage.from('photos');\n\n// Download link valid for 1 hour (7 days at most), for an <img> or a third party, without a key.\nconst { data } = await photos.createSignedUrl('alice/cat.jpg', 3600);\nconst { data: links } = await photos.createSignedUrls(['a.jpg', 'b.jpg'], 3600);\n\n// Server side: an upload link, valid for 2 hours and only once.\nconst { data: upload } = await photos.createSignedUploadUrl('alice/avatar.png');\n// Client side, with the token received:\nawait photos.uploadToSignedUrl('alice/avatar.png', upload.token, file);"}]}
---

Creating a download link requires being able to read the file. The link targets this exact content: it answers 404 as soon as the file is replaced or deleted. A signed upload runs with the identity of whoever created the link: policies decide when the file arrives. A wrong, expired or already used token gives `invalid_signature`.
