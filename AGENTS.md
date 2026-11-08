# Worklog vault: agent instructions

This Obsidian vault is the work log and notes of one project, kept with an LLM coding agent. Any coding agent reads this file; Claude Code reads it through `CLAUDE.md`.

## Start here
- Shared rules: `LLM/LLM_GUIDE.md` (read it before editing vault notes). Progress: `LLM/DEV_STATUS.md` (read only the part you need).
- Personal values (owner, commit co-author, chat language, skill folders, report file names): `LLM/vault_config.json`.
- Chat in `chat_language` from `LLM/vault_config.json` (empty: the language the user writes in). Notes, code and commits keep the language their command or rule sets.
- Read a note right before editing it: the user edits in Obsidian at the same time.
- Large notes: grep first, then read the matching section. Never read `LLM/WEEKLY_WORD.md` (script output).

## Commands
The user runs a command as a slash command (`/cmd-sync`; typing `/cmd` lists them all). Each one is a skill: agents with skill support load it from their skills folder; any other agent opens the file `LLM/skills/<skill>/SKILL.md` and follows it.

| Command | Skill | What it does |
| :--- | :--- | :--- |
| `/cmd-rollover` | `cmd-rollover` | Today → day note and Yesterday, commit (script `Tools/rollover/rollover.py`) |
| `/cmd-sync` | `cmd-sync` | Update Today / Yesterday / Ongoing in `DEV_STATUS.md` from the chat |
| `/cmd-notes-sync [date]` | `cmd-notes-sync` | Fix stale vault notes, move `[x]` Ongoing items to `PROGRESS_ARCHIVE.md` |
| `/cmd-phase [phase]` | `cmd-phase` | A phase of `Quest/Plan.md` passed on its target (phone, board, staging): record it first, then start the next |
| `/cmd-journal [date]` | `cmd-journal` | Chinese journal bullets in the day note, tone learning |
| `/cmd-report [date]` | `cmd-report` | Three Chinese parts in the week note |
| `/cmd-weekly-report` / `/cmd-weekly-report sync` | `cmd-weekly-report` | `WEEKLY_REPORT.md` |
| `/cmd-word-report` | `cmd-word-report` | Run the weekly report tool, commit and push the vault |
| (branch, commit, merge, MR) | `git-workflow` | Git and merge-request rules for the project repos |
| (test groups, test results) | `test-queue` | `Quest/Test Queue.md` rules |
| (adding or changing a diagram) | `mermaid-diagrams` | Which Mermaid type to use, readability, theme classes |

## Setup on a new machine
- `python3 Tools/setup/install_plugins.py` downloads the plugin code and the theme (git keeps only their settings); run it before the first Obsidian start.
- The vault has its commands as committed stubs (`.claude/skills/`, `.agents/skills/`: no symlinks, Obsidian Git on a phone breaks on them). `bash Tools/skills/link_skills.sh` links every skill into each repo in `projects` (`LLM/vault_config.json`), never the global folders, and writes the stub of a new skill (commit it). Rerun it after adding a skill or a project.
- Python 3 for `Tools/` scripts; Obsidian plugins and theme: see the README.

## Commits in this vault
Only the files the command names; never `git add -A`. Message `type(scope): summary`, ending with the co-author line of the agent that did the work (`coauthor` in `LLM/vault_config.json` is the default).
