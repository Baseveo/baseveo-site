---
title: "Installing"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

With npm, on macOS, Linux and Windows (x64, and arm64 except on Windows):

```bash
npm install --save-dev @baseveo/cli   # in your project: npx baseveo runs it
```

Everyone on the project and its CI then run the version of `package.json`, which is also the version of the services. The `baseveo` package is the same command, so that `npx baseveo` also works before that. No install script runs: npm installs the package that holds the binary of your system.

Without Node, on macOS and Linux:

```bash
curl -fsSL https://baseveo.com/install.sh | sh
```

The script downloads the latest release, checks it against `SHA256SUMS` and puts `baseveo` in `~/.local/bin`; `BASEVEO_VERSION` and `BASEVEO_INSTALL_DIR` change the version and the folder. Both ways give the binaries of the [GitHub releases](https://github.com/Baseveo/baseveo-cli/releases), which you can also download by hand.
