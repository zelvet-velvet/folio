---
name: cmd-new-vault
description: Folio template command /cmd-new-vault [project folder]. Use when the user runs it, or asks to start a work log / vault for a project from the Folio template: looks at the project, suggests features, asks, then builds a separate vault with its own git repo via Tools/setup/folio.py new.
---
# /cmd-new-vault [project folder]

Template root: this skill's folder resolved with `realpath`, three levels up. Run only in the template (`"template": true` in `LLM/vault_config.json`); in a vault, say it already is one and offer `/cmd-features`. Never write project notes into the template.

1. **Look at the project** (read-only): the code repo(s) the user named, or ask for them. Note whether the user owns the repo or contributes to someone else's (`git remote -v`, `git log --format=%ae | sort | uniq -c`), and what the work looks like: hardware or manual tests, a phone app with screens, protocols or wire formats, phases checked on a target, a team that wants weekly reports.
2. **Suggest features**: run `python3 Tools/setup/folio.py list`. Pick the ones the project needs and give one reason each from step 1; core is always in. Leave out what it does not need (no weekly report for a personal project, no screens without a UI).
3. **Ask once**, in a single question (a multi-select where the agent has one, otherwise a short numbered list):
    - the features, the suggested ones marked;
    - the project name and a one-line description;
    - where the vault goes: default a folder next to the code repo named `<repo>-folio`;
    - whether to create a private GitHub repo for it (`gh` logged in).
   Say what will happen: a new folder, its own git repo with one commit, no link back to the template.
4. **Build**: `python3 Tools/setup/folio.py new <dest> --name "<name>" --about "<one line>" --features <a,b> --repo <repo path> [--repo …] --owner "<owner>"` (owner and `chat_language` from the template's config unless the user said otherwise). Use `--dry-run` first only when something is unclear.
5. **In the new vault** (all edits there, never in the template):
    - fill `Build / test` in `LLM/LLM_GUIDE.md` from the repo (its README, Makefile, package files, CLAUDE.md);
    - put the first real items in `LLM/DEV_STATUS.md` Ongoing in place of the example, if the user has told you what is in progress;
    - commit these edits in the vault (`docs(vault): project information`).
6. **Link the skills** after the user agrees (it adds links and `.git/info/exclude` lines in the code repos, nothing they would commit): `python3 <dest>/Tools/setup/folio.py link`.
7. **GitHub** (only if the user said yes in step 3): `gh repo create <owner>/<dest name> --private --source <dest> --push`. Never public without being asked; never the template's remote.
8. **Report**: the vault path, its features, and next steps: `python3 Tools/setup/install_plugins.py` in the vault if it printed missing plugin code, open the folder in Obsidian and turn the plugins on, start a session in the code repo and use `/cmd-sync`.
