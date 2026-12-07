# etalii.adp.site

Publishes etalii.net, where the thinking behind ADP ("A Different Perspective") is kept: the splash at `/adp/` (`principles/index.html`) and the principles page at `/adp/principles/` (`principles/principles/index.html`), a redirect from every former address of the documentation to its page at akmeon.net, every schema at its former address, the Notion add-ons and a forward from Plicea's former showcase to plicea.net. Every ADP tool is a diagram, a designer or an editor; these words mean what [ADP terminology](https://github.com/etalii-adp/etalii.adp/blob/develop/docs/terminology.md) says they mean, which is their single source.

The documentation itself is Akmeon, at akmeon.net, whose source is [etalii.adp.ide.akmeon](https://github.com/etalii-adp/etalii.adp.ide.akmeon); until 6 December 2026 that source was this repository (etalii.adp spec 104). A change to a page of the documentation goes there. Only the principles page is written here; the redirects and schemas are generated from Akmeon's build at every publication and never kept here. `README.md` says what each address serves and how a publication is made.

## How work is done here: spec-driven development (GitHub Spec Kit)

Every change starts as a specification, written in [etalii.adp](https://github.com/etalii-adp/etalii.adp) rather than here: this repository has no Spec Kit setup of its own. A feature is `specs/NNN-feature-name/` in etalii.adp, specified, planned and split into tasks with etalii.adp's Spec Kit skills as its `CLAUDE.md` describes; its tasks name files here as `etalii.adp.site/...`, and the code arrives here in a pull request of its own, on a branch named as the feature's. That pull request's description links the feature's folder in etalii.adp and names the etalii.adp commit its tasks were taken from, and the tasks are ticked in etalii.adp only once it is merged. Work on it from etalii.adp's folder, with this repository's clone beside it, or set `SPECIFY_INIT_DIR` to etalii.adp's folder.

This repository's principles, which every plan for it is checked against, are in etalii.adp's [`.specify/memory/repositories/etalii.adp.site.md`](https://github.com/etalii-adp/etalii.adp/blob/develop/.specify/memory/repositories/etalii.adp.site.md). The documentation site's earlier features keep their numbers in etalii.adp's `specs/etalii.adp.site/`; they describe what is now etalii.adp.ide.akmeon.

Specs say *what* and *why*; plans say *how*. Do not put implementation choices in a spec.

## Branches and delivery

- `develop` is the integration branch.
- One feature per branch, named `features/<number>-<name>` (the name etalii.adp's Spec Kit gave the feature). The one exception is `claude/<name>`, which Claude's cloud sessions are handed by their harness.
- A feature branch is built in its own git worktree at `.claude/worktrees/<number>-<name>/` inside this repository (git-ignored), not in a sibling folder. Bring the branch up to date with `origin/develop` (fast-forward) before starting work in it.
- A feature branch is never merged locally into `develop`. When its work is done, push the branch from the worktree it was built in to `origin` and open a pull request into `develop`; nothing reaches `develop` except through a pull request. A ruleset on `develop` refuses direct pushes and requires the `Build` workflow's `complete` job to pass, so an agent opening a pull request that is ready enables auto-merge (merge commit) on it. Publication follows by itself: a change to `develop` starts `deploy`.
- Pull requests are merged with a merge commit, never a squash or a rebase.
- When the pull request is merged or closed, delete the branch locally and on `origin`, and remove the worktree.

## Conventions

- End commit messages written by an agent with a `Co-Authored-By:` trailer naming the model.
- When writing markdown files do not split lines to ensure a maximum line length is honored.
