---
name: cmd-new-vault
description: Folio setup, also /cmd-new-vault [project folder or goal]. Use when the user runs it, or asks to set up Folio (https://github.com/zelvet-velvet/folio) or a work log / vault for a project or for something they want to do: looks at the project or goal, suggests features, asks once, then builds a separate vault with its own git repo, links the skills and downloads the plugins.
---
# Folio setup (/cmd-new-vault)

The user says what they want to do ("I want to build a habit tracker", "a log for my firmware repo") and that they want Folio. You do the whole setup; they only answer one question and open the result in Obsidian. Never write project notes into the template, and never push to the template's remote.

**Template**: the folder with `"template": true` in `LLM/vault_config.json` (this skill's folder, three levels up, when it was loaded from there). Arrived only with the URL: look for an existing clone first (a `folio` folder next to the project or in the home folder, with `Tools/setup/features.json`) and `git pull --ff-only` it; otherwise `git clone https://github.com/zelvet-velvet/folio <parent of the project>/folio` (no project folder yet: `~/folio`). Keep the clone: vaults use it to add features later. In a vault (no `"template"`), say it already is one and offer `/cmd-features`. Run `folio.py` from the template: `python3 <template>/Tools/setup/folio.py …`.

1. **Look at the work** (read-only):
    - **A code repo exists** (named by the user, or the session's folder is one): note whether the user owns it or contributes to someone else's (`git remote -v`, `git log --format=%ae | sort | uniq -c`), how it is built and tested, and what the work looks like: hardware or manual tests, a phone app with screens, protocols or wire formats, phases checked on a target, a team that wants weekly reports.
    - **Only a goal**: take the same points from what the user said; no folder is created yet.
2. **Suggest features**: `python3 <template>/Tools/setup/folio.py list`. Core is always in; pick the others the work needs, one reason each from step 1. Leave out what it does not need (no weekly report for a personal project, no screens without a UI; `journal` and `weekly-report` write Traditional Chinese, mention it).
3. **Ask once**, in a single question (a multi-select where the agent has one, otherwise a short numbered list), with your defaults filled in:
    - the features, the suggested ones marked;
    - the project name and a one-line description;
    - only a goal: whether to create the code folder now (default `<parent>/<name>`, `git init`) or keep the vault alone for now;
    - where the vault goes: default next to the code folder, named `<repo>-folio`;
    - whether to create a private GitHub repo for the vault (only if `gh auth status` works);
    - where the **Project vault** section goes in the code repo, so an agent opened there knows the vault: `agents` (default for a repo the user owns or a new code folder: in its `AGENTS.md`, committed, so cloud sessions and other machines see it too) or `local` (default for someone else's repo: `CLAUDE.local.md`, kept out of git, Claude Code only).
   Say what will happen: a new folder with its own git repo and one commit, no link back to the template; skill links in the code repo that git ignores; the vault section in the code repo; plugin code downloaded from GitHub.
4. **Code folder** (only if the user chose it in step 3): `mkdir -p <code> && git -C <code> init`.
5. **Build**: `python3 <template>/Tools/setup/folio.py new <dest> --name "<name>" --about "<one line>" --features <a,b> [--repo <code>]… --owner "<git config user.name>" --coauthor "<the co-author line from your session's attribution rules>"`; `--coauthor ""` when the session gives none or the user wants none (then the vault's commits name only the user). Add `--chat-language` if the user writes in a language they want kept. Use `--dry-run` first only when something is unclear.
6. **In the new vault** (all edits there, never in the template):
    - fill `Build / test` in `LLM/LLM_GUIDE.md` from the repo (README, Makefile, package files, CLAUDE.md / AGENTS.md); no code yet: "(not decided yet)";
    - with only a goal, put the first steps the user described in `LLM/DEV_STATUS.md` Ongoing in place of the example; with a repo, the work the user said is in progress;
    - commit only these files: `docs(vault): project information`.
7. **GitHub** (only on a yes in step 3): `gh repo create <user>/<dest name> --private --source <dest> --push`. Never public unless asked. Before linking, so the vault section names the repo to clone.
8. **Link and plugins**: `python3 <dest>/Tools/setup/folio.py link --section <agents|local>` (skill links in the code repos, listed in their `.git/info/exclude`; the vault section; the choice is saved in `vault_config.json`: commit it in the vault) and `python3 <dest>/Tools/setup/install_plugins.py` (plugin code and theme from GitHub releases). With `agents`, commit the code repo's `AGENTS.md` (and `CLAUDE.md` when `link` made it) as `docs: point agents at the project vault`, only those files, following that repo's own commit rules.
9. **Report** in a few lines: the vault path, its features, and what the user does now:
    - open the vault folder in Obsidian (Open folder as vault), Settings → Community plugins → turn on community plugins and each plugin;
    - start a new agent session in the code folder: the commands (`/cmd-sync`, …) appear there; a session that was already open does not see new skills until it restarts;
    - `/cmd-features` changes the features later.
