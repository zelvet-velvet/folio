# Folio

**English** · [繁體中文](README.zh-TW.md)

An Obsidian vault template for keeping a project's work log and notes **together with an LLM coding agent** (Claude Code, Codex, or any agent that reads `AGENTS.md`).

You work with the agent in chat as usual. Short commands (`/cmd-sync`, `/cmd-rollover`, …) let it keep the status list, the notes, the test checklists and, if you want them, a journal and a weekly report up to date. Each command is an [Agent Skill](https://agentskills.io) stored in the vault, so the rules are versioned with your notes.

**One vault per project, only the features it needs.** This repo is the template. Ask your agent to set it up: it makes a separate vault for your project, with its own git repo, after it has looked at the project and suggested which features fit. It works the same for your own repos and for repos you contribute to: nothing is added to the code repo's git.

---

## Start a project

Open your coding agent in the folder where your projects live, talk the idea through, and when you know what to call it, point the agent here:

> I want a habit-tracker app for my phone. … Let's call it Streak. Make the project with https://github.com/zelvet-velvet/folio.

> Set up https://github.com/zelvet-velvet/folio for my repo `~/code/robot-arm`.

The agent takes the name and the idea from the chat, suggests features with a reason each, and asks you once, on one screen: the features, where the two folders go, and whether to make private GitHub repos. It shows the plan, and on your yes makes **two repos side by side**:

- **`streak`**, the code repo, with an `AGENTS.md` whose **Project vault** section tells every agent opened there where the notes are;
- **`streak-folio`**, the vault: status, notes, the project's memory, test lists and the commands, in its own git repo.

**Then you do two things**: open `streak-folio` in Obsidian (choose *Trust author and enable plugins*; the plugins install themselves), and **start a new agent session in `streak`**. That is where you work from now on: `/cmd-sync` and the other commands are there, and the agent reads the vault first.

The vault has **no link back to this template**, so your notes stay yours and never land here. The template clone is kept so `/cmd-features` can add features later.

> [!NOTE]
> **For agents**: to start a project with Folio, clone this repo (or reuse a clone with `Tools/setup/features.json`, after `git pull`), then read and follow [`LLM/skills/cmd-new-project/SKILL.md`](LLM/skills/cmd-new-project/SKILL.md) from the clone. Do not write the user's notes into the template.

No agent at hand: `git clone https://github.com/zelvet-velvet/folio`, then `python3 folio/Tools/setup/folio.py new streak-folio --name Streak --repo streak` shows a numbered menu of features (`--features test-queue,plan` skips it); then `folio.py link --section agents` and `install_plugins.py` in the new vault.

## Features

Core is always in; pick the rest per project. `/cmd-features` (or `folio.py add` / `remove`) changes them later; removed notes stay in the vault's git history.

| Feature | What it adds | Commands |
| :--- | :--- | :--- |
| **core** | `DEV_STATUS.md` (Today · Yesterday · Ongoing), `Quest/` for current work, `Notes/` for topic notes, git rules, the Obsidian theme and plugins | `/cmd-sync`, `/cmd-rollover`, `/cmd-features` |
| test-queue | One test checklist per branch, ticked as results come in; for work tested by hand or on hardware | (skill `test-queue`) |
| plan | `Quest/Plan.md` phases; a phase that passed on its target (phone, board, staging) is recorded before the next starts | `/cmd-phase` |
| archive | Fixes notes that disagree with the code, moves finished items to `PROGRESS_ARCHIVE.md` | `/cmd-notes-sync` |
| docs | `Spec/` (wire formats, protocols), `Impl/` (one note per module), `Reference/` | |
| journal | Day and week notes (Templater, Calendar), summaries in your own tone (Traditional Chinese, `LLM/TONE.md`) | `/cmd-journal`, `/cmd-report` |
| weekly-report | `WEEKLY_REPORT.md` and a filled company Word `.doc` (needs journal; Word on Windows) | `/cmd-weekly-report`, `/cmd-word-report` |
| diagrams | Dark theme for every Mermaid type, the `mermaid-diagrams` skill, a headless preview tool | (skill `mermaid-diagrams`) |
| screens | App screens on phone frames with the [Vellum](https://github.com/zelvet-velvet/vellum) plugin, in a JSON the agent builds from | |

A personal app might take `test-queue` and `plan`; firmware at work might take everything. Features are defined in `Tools/setup/features.json`: files, skills, plugins, CSS snippets and config keys, so a new one is one entry there.

---

## How it works

### Starting a project

```mermaid
sequenceDiagram
    autonumber
    actor You
    participant A as Agent (in your projects folder)
    participant F as Folio template
    participant P as streak + streak-folio
    You->>A: the idea, a name, "make it with Folio"
    A->>F: clone it (or pull a clone it finds)
    A->>You: one screen: features, places, GitHub
    You->>A: picks
    A->>You: the plan: folders, repos, what lands in the code repo
    You->>A: yes
    A->>P: code repo, vault (folio.py new), GitHub repos
    A->>P: folio.py link: skill links, Project vault section, first commits
    A->>You: open streak-folio in Obsidian, start a new session in streak
```

### What you get

```mermaid
flowchart LR
    T["Folio template<br/>(clone kept, never written to)"] -- "folio.py new" --> V
    subgraph V ["streak-folio: the vault, own git repo"]
        DS["LLM/DEV_STATUS.md<br/>Today · Yesterday · Ongoing"]
        NO["Notes/<br/>decisions, ideas"]
        QU["Quest/<br/>Test Queue, Plan"]
        SK["LLM/skills/<br/>the commands"]
    end
    subgraph R ["streak: the code repo"]
        AG["AGENTS.md<br/>Project vault section"]
        LK[".claude/skills/<br/>links, ignored by git"]
    end
    SK -- "folio.py link" --> LK
    V -- "folio.py link" --> AG
    C(["agent session in streak"]) --> AG
    C -- "/cmd-sync, test results" --> DS & NO & QU
```

The vault is the project's memory: an agent's own memory stays on one machine, so ideas, open tasks and decisions go into the vault, where every machine, every agent and you in Obsidian see them. The Project vault section is what makes a fresh session in the code repo find it: the vault's path (and its GitHub repo to clone, in a cloud session), what to read first, and where things go.

### A day with the vault

```mermaid
sequenceDiagram
    autonumber
    actor You
    participant A as Agent
    participant S as DEV_STATUS.md
    participant Q as Test Queue
    You->>A: work on the code in chat
    A->>Q: test group for the branch
    You->>A: "A2 passed on the board"
    A->>Q: tick A2, update status
    You->>A: /cmd-sync
    A->>S: update Today and Ongoing
    Note over You,S: end of the day
    You->>A: /cmd-rollover
    A->>S: Today becomes Yesterday, git commit
```

### What the agent reads, and when

```mermaid
flowchart TB
    subgraph always [Every session]
        AG["AGENTS.md<br/>rules + command table of this vault"]
    end
    subgraph run [Only when a command runs]
        SK["the command's SKILL.md"]
        ST["DEV_STATUS.md<br/>Today · Yesterday · Ongoing"]
    end
    subgraph ask [Only when asked]
        AR[archives, old test groups]
    end
    AG --> SK --> ST
    ST -. history .-> AR
```

`DEV_STATUS.md` shows each section as a foldable callout with a count (`3 items`, `25 open`); `Tools/status/counts.py` keeps the counts right.

### Your repo or someone else's

The skills live in the vault (`LLM/skills/`) and reach a code repo as symlinks in its **project** skills folder (`.claude/skills` for Claude Code, `.agents/skills` for Codex), never the global `~/.claude/skills`, so the commands exist only in that project's sessions and always reach its vault. Each link is listed in the repo's `.git/info/exclude`: the repo gets no commit and no untracked files, which is what you want in a repo someone else owns, and skills the repo commits itself stay committable. The vault itself has the commands as small committed stubs, so a fresh clone, a cloud session or Obsidian Git on a phone (which breaks on symlinks) has them too. Links are WSL symlinks: an agent running natively on Windows does not follow them in a repo on `/mnt/c`.

`folio.py link` also writes a **Project vault** section into each code repo, between `<!-- folio:vault -->` markers, rewritten on every run: where the vault is (and its GitHub repo, for a session where it is not on the machine), that the vault is the project's memory (ideas and tasks in `DEV_STATUS.md`, decisions in `Notes/`), the Test Queue, Plan and docs when the vault has them, and its commands. `vault_section` in `LLM/vault_config.json` (or `link --section`) says where: `agents`, the repo's `AGENTS.md` (`CLAUDE.md` is made to import it), for a repo you own, committed so every machine and cloud session has it; `local` (the default), `CLAUDE.local.md`, kept out of git, for someone else's repo (Claude Code only); `off`, none.

---

## Setup details

- **Plugin code and theme**: git keeps each plugin's settings but not its code. The vault repairs itself: open it in Obsidian, choose **Trust author and enable plugins**, and the **Folio Setup** plugin downloads the code of every missing plugin and the **Minimal** theme from their GitHub releases and turns those plugins on (also on a phone; command *Folio Setup: Repair plugins and theme now* runs it again). From a terminal, `python3 Tools/setup/install_plugins.py` does the same (`--dry-run` only checks the links). Both read `.obsidian/plugins/folio-setup/plugins.json`, which `folio.py` keeps in step with the vault's features. The CSS snippets of the vault's features are already enabled.
- **Your values**: `LLM/vault_config.json` (`owner`, `coauthor`, `chat_language`, `projects`, and the settings of features such as `weekly_report`).
- **New machine**: clone the vault and its code repos side by side, open the vault in Obsidian (Folio Setup fetches the plugin code) and run `python3 Tools/setup/folio.py link`.
- **The template itself** has `"template": true` in its config: agents refuse to write project notes into it and point to `/cmd-new-project`.

Needs Python 3.9+ for `Tools/` (standard library only). Filling the company `.doc` needs Windows with Word, reached from WSL.

<details>
<summary><b>Plugins and what they are for</b></summary>

| Plugin | Feature | Needed for |
| :--- | :--- | :--- |
| Minimal Theme Settings | core | Colourful headings and theme options |
| Style Settings | core | Colour controls of the Popping and Locking snippet |
| Breadcrumbs | core | `up:` links and the folder-note maps |
| Dataview | core | Tables and lists from note properties |
| Tab Panels | core | Tabbed notes (styled by `tab-panels-vertical.css`) |
| Hover Editor | core | Editing in hover popups |
| Folio Setup | core | Own plugin, code in this repo. When the vault opens, downloads the code of missing plugins and the theme and turns them on, so a fresh clone works |
| Hover Fit | core | Own plugin, code in this repo. Sizes a Hover Editor popover to the heading section a link points to, for links inside `class="hover-fit"` |
| make.md | core | Note and folder icons (`sticker:`, Lucide) and folder notes; it shows the file name as the title, so notes have no `# Title` line |
| Templater | journal | Day and week notes (`_Meta/Template`, scripts in `_Meta/Scripts`). *Trigger Templater on new file creation* is on, so a note made by Daily notes or Calendar is filled in at once |
| Calendar | journal | Opening day and week notes from a calendar |
| Mermaid ELK Renderer | diagrams | Obsidian before 1.15: ELK layout and Mermaid 11.17; Obsidian 1.15 draws diagrams with Pele and does not use it |
| Vellum | screens | Laying out app screens on phone frames (`Spec/Screens.md`) |

Without Python: delete a plugin's folder, install it from Settings → Community plugins → Browse, then restore its `data.json` from git.

</details>

---

## Commands

| Command | Feature | Does |
| :--- | :--- | :--- |
| `/cmd-new-project` | template | Start a project: the code repo and its vault, GitHub repos, links, the vault section |
| `/cmd-sync` | core | Update Today, Yesterday and Ongoing from the chat |
| `/cmd-rollover` | core | Today to Yesterday (and into the journal day note), commit |
| `/cmd-features` | core | List, add or remove features |
| `/cmd-phase [phase]` | plan | Record a phase that passed on its target, then start the next |
| `/cmd-notes-sync [date]` | archive | Fix notes that disagree with the code, archive finished items |
| `/cmd-journal [date]` | journal | Journal summary in the day note, learning from your edits |
| `/cmd-report [date]` | journal | Three-part summary in the week note |
| `/cmd-weekly-report [sync]` | weekly-report | Rebuild / update `WEEKLY_REPORT.md` |
| `/cmd-word-report` | weekly-report | Word-ready HTML and the company `.doc`, commit and push |

Skills that work without a command: `git-workflow` (branches, `--no-ff` merges, merge requests; core), `test-queue`, `mermaid-diagrams`.

---

## Diagrams

With the `diagrams` feature. Every Mermaid type gets a dark, readable look: dark cards with coloured outlines, light text with a dark outline on solid colour blocks, edge-label pills, white note chips, and one palette for all charts. With Pele, nodes lift and glow on hover and an edge flows when you point at it (off with reduced motion). Obsidian 1.15 and later draw ```mermaid blocks with their own renderer, [Pele](https://github.com/obsidianmd/pele), styled by `pele-afterglow.css` (the palette through Pele's CSS variables, the `:::pass` / `:::fail` … classes, and diagrams sized to the Appearance font size). Older Obsidian draws them with Mermaid.js, styled by `mermaid-afterglow.css`. Both snippets are on; each matches only its own renderer. `_Meta/Mermaid Preview.md` draws all 34 samples live in the vault.

![Mermaid diagrams in the vault theme](docs/mermaid-gallery.png)

- Mark meaning with built-in classes, no colours in the diagram: `:::pass`, `:::fail`, `:::warn`, `:::info`, `:::muted`.
- Tree views take status classes on the comment: `:::new`, `:::edited`, `:::ported`, `:::removed`.
- After changing a colour, `python3 Tools/mermaid_preview/preview.py render` draws every type with Obsidian's own renderer (Pele, or Mermaid.js before 1.15) in headless Edge, so you can check it without opening each note; `preview.py gallery` redraws the picture above.

---

## Customising

| To change | Edit |
| :--- | :--- |
| A vault's features | `/cmd-features`, or `python3 Tools/setup/folio.py add` / `remove` |
| What a feature contains, or a new feature | `Tools/setup/features.json` (in the template) |
| A command's rules | `LLM/skills/<name>/SKILL.md` (applies to every linked agent at once) |
| Shared rules for the agent | `AGENTS.md` and `LLM/LLM_GUIDE.md` |
| Your name, co-author line, chat language, projects, report file names | `LLM/vault_config.json` |
| Colours | Style Settings → Popping and Locking (swatches in `_Meta/Theme Color Preview.md`) |
| Diagram look | `.obsidian/snippets/pele-afterglow.css` (Obsidian 1.15+), `mermaid-afterglow.css` (older); `preview.py render` checks the one your Obsidian uses |
| Journal tone (journal) | `LLM/TONE.md` (it also learns from your edits) |

---

## Credits

- **[Popping and Locking](https://github.com/hedinne/popping-and-locking-vscode)** by hedinne (MIT): the palette and syntax colours of `popping-and-locking.css` come from this VS Code theme. Licence text: [`licenses/popping-and-locking-vscode.txt`](licenses/popping-and-locking-vscode.txt).
- **[Minimal](https://github.com/kepano/obsidian-minimal)** by kepano (MIT): the theme the snippets are layered on; installed separately, not included.
- **[Pele](https://github.com/obsidianmd/pele)** (MIT): Obsidian's diagram renderer since 1.15; `pele-afterglow.css` only sets its CSS variables and classes.
- **[Mermaid](https://mermaid.js.org)** (MIT): rendered by Obsidian before 1.15 and the Mermaid ELK Renderer plugin; `mermaid-afterglow.css` only restyles its output.
- **Plugins**: this repo keeps only their settings (`data.json`, `manifest.json`); the code is downloaded from each author's release by the Folio Setup plugin or `Tools/setup/install_plugins.py`.

  | Plugin | Author | Licence |
  | :--- | :--- | :--- |
  | [Templater](https://github.com/silentvoid13/Templater) | SilentVoid13 | AGPL-3.0 |
  | [Minimal Theme Settings](https://github.com/kepano/obsidian-minimal-settings) | kepano | MIT |
  | [Style Settings](https://github.com/obsidian-community/obsidian-style-settings) | mgmeyers / obsidian-community | GPL-3.0 |
  | [Breadcrumbs](https://github.com/michaelpporter/breadcrumbs) | michaelpporter | MIT |
  | [Calendar](https://github.com/liamcain/obsidian-calendar-plugin) | liamcain | MIT |
  | [Dataview](https://github.com/blacksmithgu/obsidian-dataview) | blacksmithgu | MIT |
  | [Tab Panels](https://github.com/gnoxnahte/obsidian-tab-panels) | GnoxNahte | MIT |
  | [Mermaid ELK Renderer](https://github.com/smolblackhole/mermaid-elk-renderer) | SmolBlackHole | MIT |
  | [Hover Editor](https://github.com/nothingislost/obsidian-hover-editor) | nothingislost | MIT |
  | [make.md](https://github.com/make-md/makemd) | make.md | MIT |
  | [Vellum](https://github.com/zelvet-velvet/vellum) | zelvet-velvet | MIT |
  | Hover Fit (`.obsidian/plugins/hover-fit`, code kept in this repo) | this repo | MIT |

## Licence

MIT, see [`LICENSE`](LICENSE). Third-party parts keep their own licences (see Credits).
