# etalii.adp.site

[![Build](https://github.com/etalii-adp/etalii.adp.site/actions/workflows/build.yml/badge.svg?branch=develop)](https://github.com/etalii-adp/etalii.adp.site/actions/workflows/build.yml?query=branch%3Adevelop)

Publishes [etalii.net](https://etalii.net/adp/), where the thinking behind ADP, A Different Perspective, is kept. The documentation of ADP's tools and languages is Akmeon, at [akmeon.net](https://akmeon.net), whose source is [etalii.adp.ide.akmeon](https://github.com/etalii-adp/etalii.adp.ide.akmeon); until 6 December 2026 it was this repository and was published at `etalii.net/adp/` (etalii.adp spec 104).

| Address | Page | From |
| --- | --- | --- |
| `/` | leads to `/adp/` | `root/` here |
| `/adp/` | the splash of ADP: one cloud of points read as text, a diagram, a hierarchy and knowledge, with the ways to the principles, Plicea and Akmeon | `principles/` here |
| `/adp/principles/` | the principles page of ADP, the thinking behind it | `principles/principles/` here |
| `/adp/<path>` of a page of Akmeon | a redirect to `https://akmeon.net/<path>`, query and fragment kept | generated from Akmeon's build |
| `/adp/<language>/schema/<version>/<file>` | the schema, the same bytes as at akmeon.net | Akmeon's build |
| `/adp/experiment/hosting/` and below | a forward to the same page of Plicea at plicea.net | `assemble.mjs` |
| `/adp-notion/` | the Notion add-ons | etalii.adp.ide.notion |
| any other `/adp/...` | sent on to the same address at akmeon.net | `assemble.mjs` |
| `/robots.txt` | lets every crawler in, and names the sitemap | `root/` here |
| `/adp/sitemap.xml` | the pages a search engine should find: the splash and the principles page | `assemble.mjs` |
| `/adp/version.json` | which commits etalii.net was built from | `assemble.mjs` |

## How it is published

The `deploy` workflow (`.github/workflows/deploy.yml`) checks out this repository and `develop` of etalii.adp.ide.akmeon and etalii.adp.ide.notion, builds each with its own build, puts etalii.net together with `node assemble.mjs` and deploys it to GitHub Pages. It runs on every change to `develop` here, by hand (etalii.adp.ide.notion starts it by name after a change of its add-ons), and every 15 minutes, when it publishes only if akmeon's `develop` moved since the last publication. A run that fails publishes nothing, and etalii.net stays as it was. The `Build` workflow does the same without the add-ons, and without publishing, on every pull request.

To try it, clone etalii.adp.ide.akmeon into `akmeon/` here, run `npm ci` and `npm run build` in it, then `node assemble.mjs`; the publication is in `dist/`.
