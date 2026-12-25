---
title: "Service images"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

`start` uses the `ghcr.io/baseveo/baseveo-<service>` images, at the CLI's version (`latest` for a development CLI). They are public: no registry login is needed.

To run the services from a source folder instead of the published images, `--source` builds them from a folder that contains the `baseveo-gateway`, `baseveo-auth`, `baseveo-rest`, `baseveo-realtime`, `baseveo-storage`, `baseveo-meta` and `baseveo-studio` repos, and `baseveo-functions` for a project with edge functions, at the tag of the CLI's version (a CLI and services of different versions may not start together):

```bash
version=v0.11.0   # the version of your CLI
mkdir -p ~/code/baseveo && cd ~/code/baseveo
for name in gateway auth rest realtime storage meta studio infra; do
  git clone --branch "$version" https://github.com/Baseveo/baseveo-$name.git
done
cd ~/my-app
baseveo start --source ~/code/baseveo
```
