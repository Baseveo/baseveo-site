---
title: "Install the CLI"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/getting-started/README.md"
prev: false
next: false
tableOfContents: false
guideExamples: [{"title":"Install the latest version","language":"bash","code":"curl -fsSL https://baseveo.com/install.sh | sh"},{"title":"Or add it to your project","language":"bash","code":"npm install --save-dev @baseveo/cli"}]
---

Install Docker with the Compose plugin before starting your first project.

On macOS and Linux, this script downloads the latest `baseveo`, checks it against the checksums of its release and puts it in `~/.local/bin`, without `sudo`. Run it again to upgrade.

Set `BASEVEO_VERSION` for another version than the latest, and `BASEVEO_INSTALL_DIR` for another folder. You can [read the script](https://baseveo.com/install.sh) first.

On Windows, or to give everyone on a JavaScript project the same version, install the CLI from npm in your project, with Node 22 or later. Then write `npx baseveo` where this guide writes `baseveo`.

To install it by hand, download the binary for your system from the [`baseveo-cli` releases](https://github.com/Baseveo/baseveo-cli/releases), check it against `SHA256SUMS`, and put it on your `PATH` as `baseveo`.
