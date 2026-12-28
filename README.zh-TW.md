# Folio

[English](README.md) · **繁體中文**

Obsidian 筆記庫範本，用於與 **LLM 程式開發 agent** 一同維護專案的工作紀錄與筆記（Claude Code、Codex，或其他可讀取 `AGENTS.md` 的 agent）。

開發時於對話中與 agent 協作，再以簡短指令（`/cmd-sync`、`/cmd-rollover`…）更新進度清單、筆記、測試清單，以及視需要啟用的日誌與週報。每個指令皆為一個 [Agent Skill](https://agentskills.io)，存放於筆記庫，並與筆記一同以 git 管理版本。

**一個專案一個筆記庫，只啟用需要的功能。** 本 repo 為範本。請 agent 幫你設定：它會先檢視專案並建議適合的功能，再為專案建立獨立的筆記庫與 git repo。自己的 repo 與參與他人的 repo 皆適用：不會在程式碼 repo 的 git 中新增任何內容。

---

## 建立專案

在放專案的資料夾開啟 coding agent，先聊聊構想，決定好名稱後，把本 repo 給 agent：

> 我想做一個手機上的習慣追蹤 App。……就叫 Streak 吧。用 https://github.com/zelvet-velvet/folio 建立這個專案。

> 用 https://github.com/zelvet-velvet/folio 幫我的 repo `~/code/robot-arm` 設定好。

Agent 會從對話取得名稱與構想，建議功能並逐項說明理由，再於同一個畫面一次詢問：功能、兩個資料夾的位置，以及是否建立私人 GitHub repo。它會先列出計畫，經你同意後建立**相鄰的兩個 repo**：

- **`streak`**：程式碼 repo，其 `AGENTS.md` 含 **Project vault** 段落，讓在此開啟的每個 agent 知道筆記在哪；
- **`streak-folio`**：筆記庫，存放進度、筆記、專案的記憶、測試清單與指令，擁有獨立的 git repo。

**接著你只需做兩件事**：以 Obsidian 開啟 `streak-folio`（選擇 *Trust author and enable plugins*，外掛會自行安裝），並**在 `streak` 開啟新的 agent 工作階段**。之後都在這裡工作：`/cmd-sync` 等指令都在，agent 也會先讀筆記庫。

筆記庫**不連回本範本**，因此筆記只屬於你，不會進入範本。範本的 clone 會保留，以便之後透過 `/cmd-features` 新增功能。

> [!NOTE]
> **給 agent**：以 Folio 建立專案時，clone 本 repo（或於 `git pull` 後沿用含 `Tools/setup/features.json` 的既有 clone），再讀取並依照 clone 中的 [`LLM/skills/cmd-new-project/SKILL.md`](LLM/skills/cmd-new-project/SKILL.md) 執行。不要將使用者的筆記寫入範本。

不使用 agent 時：`git clone https://github.com/zelvet-velvet/folio`，再執行 `python3 folio/Tools/setup/folio.py new streak-folio --name Streak --repo streak` 顯示功能編號選單（加上 `--features test-queue,plan` 則略過選單）；接著於新筆記庫中執行 `folio.py link --section agents` 與 `install_plugins.py`。

## 功能

核心功能固定啟用，其餘依專案選擇。之後可用 `/cmd-features`（或 `folio.py add` / `remove`）調整；移除的筆記仍保留於筆記庫的 git 紀錄中。

| 功能 | 內容 | 指令 |
| :--- | :--- | :--- |
| **core** | `DEV_STATUS.md`（Today · Yesterday · Ongoing）、`Quest/` 進行中工作、`Notes/` 主題筆記、git 規則、Obsidian 主題與外掛 | `/cmd-sync`、`/cmd-rollover`、`/cmd-features` |
| test-queue | 每個分支一份測試清單，回報結果時即時勾選；適用於手動或硬體測試 | （skill `test-queue`） |
| plan | `Quest/Plan.md` 開發階段；於目標裝置（手機、開發板、staging）驗收通過後先記錄，再開始下一階段 | `/cmd-phase` |
| archive | 修正與程式碼不一致的筆記，並將完成項目移至 `PROGRESS_ARCHIVE.md` | `/cmd-notes-sync` |
| docs | `Spec/`（通訊格式、協定）、`Impl/`（每個模組一份筆記）、`Reference/` | |
| journal | 日誌與週記（Templater、Calendar），依個人語氣撰寫摘要（繁體中文，`LLM/TONE.md`） | `/cmd-journal`、`/cmd-report` |
| weekly-report | `WEEKLY_REPORT.md` 與填寫完成的公司 Word `.doc`（需 journal；需 Windows 版 Word） | `/cmd-weekly-report`、`/cmd-word-report` |
| diagrams | 所有 Mermaid 圖表類型的深色主題、`mermaid-diagrams` skill、背景預覽工具 | （skill `mermaid-diagrams`） |
| screens | 以 [Vellum](https://github.com/zelvet-velvet/vellum) 外掛將 App 畫面排列於手機外框上，agent 依其 JSON 實作 | |

個人 App 可選 `test-queue` 與 `plan`；公司韌體專案可全部啟用。功能定義於 `Tools/setup/features.json`（檔案、skill、外掛、CSS 片段、設定欄位），新增功能只需加入一筆設定。

---

## 運作方式

### 建立專案

```mermaid
sequenceDiagram
    autonumber
    actor You as 你
    participant A as Agent（在專案資料夾）
    participant F as Folio 範本
    participant P as streak + streak-folio
    You->>A: 構想、名稱、「用 Folio 建立」
    A->>F: clone（或 pull 找到的 clone）
    A->>You: 一個畫面：功能、位置、GitHub
    You->>A: 選擇
    A->>You: 計畫：資料夾、repo、程式碼 repo 會新增的內容
    You->>A: 同意
    A->>P: 程式碼 repo、筆記庫（folio.py new）、GitHub repo
    A->>P: folio.py link：skill 連結、Project vault 段落、首次 commit
    A->>You: 以 Obsidian 開啟 streak-folio，在 streak 開新工作階段
```

### 建立的內容

```mermaid
flowchart LR
    T["Folio 範本<br/>（保留 clone，不寫入）"] -- "folio.py new" --> V
    subgraph V ["streak-folio：筆記庫，獨立 git repo"]
        DS["LLM/DEV_STATUS.md<br/>Today · Yesterday · Ongoing"]
        NO["Notes/<br/>決定、想法"]
        QU["Quest/<br/>Test Queue、Plan"]
        SK["LLM/skills/<br/>指令"]
    end
    subgraph R ["streak：程式碼 repo"]
        AG["AGENTS.md<br/>Project vault 段落"]
        LK[".claude/skills/<br/>連結，不納入 git"]
    end
    SK -- "folio.py link" --> LK
    V -- "folio.py link" --> AG
    C(["streak 中的 agent 工作階段"]) --> AG
    C -- "/cmd-sync、測試結果" --> DS & NO & QU
```

筆記庫是專案的記憶：agent 自己的記憶只留在一台電腦上，因此想法、待辦與決定都記在筆記庫，每台電腦、每個 agent 以及在 Obsidian 中的你都看得到。Project vault 段落讓程式碼 repo 中新開的工作階段找得到它：筆記庫的路徑（雲端工作階段則有要 clone 的 GitHub repo）、先讀什麼，以及各項內容記在哪裡。

### 筆記庫的一天

```mermaid
sequenceDiagram
    autonumber
    actor You as 你
    participant A as Agent
    participant S as DEV_STATUS.md
    participant Q as Test Queue
    You->>A: 於對話中開發
    A->>Q: 建立分支的測試群組
    You->>A: 「A2 在開發板上通過」
    A->>Q: 勾選 A2，更新狀態
    You->>A: /cmd-sync
    A->>S: 更新 Today 與 Ongoing
    Note over You,S: 一天結束
    You->>A: /cmd-rollover
    A->>S: Today 移至 Yesterday，git commit
```

### Agent 讀取的內容與時機

```mermaid
flowchart TB
    subgraph always [每個工作階段]
        AG["AGENTS.md<br/>規則與本筆記庫的指令表"]
    end
    subgraph run [僅於執行指令時]
        SK["該指令的 SKILL.md"]
        ST["DEV_STATUS.md<br/>Today · Yesterday · Ongoing"]
    end
    subgraph ask [僅於需要時]
        AR[封存紀錄、舊測試群組]
    end
    AG --> SK --> ST
    ST -. 歷史 .-> AR
```

`DEV_STATUS.md` 的每個區段以可摺疊的 callout 顯示數量（`3 items`、`25 open`），由 `Tools/status/counts.py` 維持正確。

### 自己的 repo 或他人的 repo

Skill 存放於筆記庫（`LLM/skills/`），以 symlink 連結至程式碼 repo 的**專案** skill 資料夾（Claude Code 為 `.claude/skills`，Codex 為 `.agents/skills`），不使用全域的 `~/.claude/skills`，因此指令只出現在該專案的工作階段，且一定對應到其筆記庫。每個連結都列於該 repo 的 `.git/info/exclude`：repo 不會產生 commit 或未追蹤檔案，適合參與他人的 repo，repo 本身提交的 skill 也不受影響。筆記庫本身以小型 stub 檔提交指令，因此新的 clone、雲端工作階段或手機上的 Obsidian Git（遇到 symlink 會出錯）皆可使用。連結為 WSL symlink：於 Windows 原生執行的 agent 無法跟隨 `/mnt/c` 上 repo 的連結。

`folio.py link` 也會在每個程式碼 repo 寫入 **Project vault** 段落（位於 `<!-- folio:vault -->` 標記之間，每次執行都會重寫）：筆記庫的位置（以及其 GitHub repo，供本機沒有筆記庫的工作階段 clone）、筆記庫是專案的記憶（想法與待辦記在 `DEV_STATUS.md`，決定記在 `Notes/`）、筆記庫有的 Test Queue、Plan 與文件，以及其指令。`LLM/vault_config.json` 的 `vault_section`（或 `link --section`）決定位置：`agents` 寫入 repo 的 `AGENTS.md`（並讓 `CLAUDE.md` 匯入它），適合自己的 repo，提交後每台電腦與雲端工作階段都看得到；`local`（預設）寫入 `CLAUDE.local.md`，不納入 git，適合他人的 repo（僅 Claude Code 讀取）；`off` 則不寫。

---

## 設定細節

- **外掛程式碼與主題**：git 僅保存外掛設定，不含程式碼。筆記庫會自行修復：以 Obsidian 開啟並選擇 **Trust author and enable plugins**，**Folio Setup** 外掛即從 GitHub release 下載缺少的外掛程式碼與 **Minimal** 主題並啟用這些外掛（手機亦可；指令 *Folio Setup: Repair plugins and theme now* 可再次執行）。終端機中 `python3 Tools/setup/install_plugins.py` 功能相同（`--dry-run` 僅檢查連結）。兩者皆讀取 `.obsidian/plugins/folio-setup/plugins.json`，由 `folio.py` 依筆記庫功能維護。各功能的 CSS 片段已預先啟用。
- **個人設定**：`LLM/vault_config.json`（`owner`、`coauthor`、`chat_language`、`projects`，以及 `weekly_report` 等功能設定）。
- **新電腦**：將筆記庫與程式碼 repo clone 至相鄰位置，以 Obsidian 開啟筆記庫（Folio Setup 會下載外掛程式碼），再執行 `python3 Tools/setup/folio.py link`。
- **範本本身**的設定含 `"template": true`：agent 不會在範本中寫入專案筆記，並改為建議 `/cmd-new-project`。

`Tools/` 需 Python 3.9 以上（僅使用標準函式庫）。填寫公司 `.doc` 需 Windows 版 Word，由 WSL 呼叫。

<details>
<summary><b>外掛與用途</b></summary>

| 外掛 | 功能 | 用途 |
| :--- | :--- | :--- |
| Minimal Theme Settings | core | 彩色標題與主題選項 |
| Style Settings | core | Popping and Locking 片段的顏色設定 |
| Breadcrumbs | core | `up:` 連結與資料夾筆記地圖 |
| Dataview | core | 依筆記屬性產生表格與清單 |
| Tab Panels | core | 分頁筆記（樣式由 `tab-panels-vertical.css` 設定） |
| Hover Editor | core | 於懸浮視窗中編輯 |
| Folio Setup | core | 自製外掛，程式碼保存於 repo。開啟筆記庫時下載缺少的外掛程式碼與主題並啟用，新 clone 即可使用 |
| Hover Fit | core | 自製外掛，程式碼保存於 repo。對 `class="hover-fit"` 內的連結，將 Hover Editor 視窗大小調整為連結指向的標題區段 |
| make.md | core | 筆記與資料夾圖示（`sticker:`，Lucide）及資料夾筆記；以檔名作為標題，因此筆記不寫 `# 標題` |
| Templater | journal | 日誌與週記（`_Meta/Template`，腳本位於 `_Meta/Scripts`）。已啟用 *Trigger Templater on new file creation*，由 Daily notes 或 Calendar 建立的筆記會立即套用範本 |
| Calendar | journal | 從月曆開啟日誌與週記 |
| Mermaid ELK Renderer | diagrams | Obsidian 1.15 之前：ELK 排版與 Mermaid 11.17；1.15 起改以 Pele 繪製，不使用此外掛 |
| Vellum | screens | 將 App 畫面排列於手機外框（`Spec/Screens.md`） |

不使用 Python 時：刪除外掛資料夾，從 Settings → Community plugins → Browse 安裝，再從 git 還原其 `data.json`。

</details>

---

## 指令

| 指令 | 功能 | 說明 |
| :--- | :--- | :--- |
| `/cmd-new-project` | 範本 | 建立專案：程式碼 repo 與筆記庫、GitHub repo、連結、筆記庫段落 |
| `/cmd-sync` | core | 依對話內容更新 Today、Yesterday 與 Ongoing |
| `/cmd-rollover` | core | Today 移至 Yesterday（並寫入日誌筆記），commit |
| `/cmd-features` | core | 列出、新增或移除功能 |
| `/cmd-phase [階段]` | plan | 記錄於目標裝置驗收通過的階段，再開始下一階段 |
| `/cmd-notes-sync [日期]` | archive | 修正與程式碼不一致的筆記，封存完成項目 |
| `/cmd-journal [日期]` | journal | 於日誌筆記撰寫摘要，並從修改中學習 |
| `/cmd-report [日期]` | journal | 於週記撰寫三段摘要 |
| `/cmd-weekly-report [sync]` | weekly-report | 重建／更新 `WEEKLY_REPORT.md` |
| `/cmd-word-report` | weekly-report | 產生 Word 格式 HTML 與公司 `.doc`，commit 並 push |

不需指令即可運作的 skill：`git-workflow`（分支、`--no-ff` 合併、merge request；core）、`test-queue`、`mermaid-diagrams`。

---

## 圖表

需啟用 `diagrams` 功能。所有 Mermaid 圖表類型使用統一的深色外觀：深色卡片搭配彩色外框、實色色塊上的淺色描邊文字、連線標籤膠囊、白底註記，並共用同一組配色。以 Pele 繪製時，滑鼠移到節點上會浮起並發光，移到連線上會顯示流動效果（系統設定減少動態時關閉）。Obsidian 1.15 起以內建繪圖器 [Pele](https://github.com/obsidianmd/pele) 繪製 ```mermaid 區塊，由 `pele-afterglow.css` 設定外觀（以 Pele 的 CSS 變數套用配色、`:::pass` / `:::fail` 等類別，圖表大小隨外觀字型大小縮放）；較舊的 Obsidian 以 Mermaid.js 繪製，由 `mermaid-afterglow.css` 設定。兩個片段皆啟用，各自只作用於對應的繪圖器。`_Meta/Mermaid Preview.md` 於筆記庫中即時繪製全部 34 個範例。

![筆記庫主題下的 Mermaid 圖表](docs/mermaid-gallery.png)

- 以內建 class 標示意義，圖表中不寫顏色：`:::pass`、`:::fail`、`:::warn`、`:::info`、`:::muted`。
- 樹狀圖註解可加上狀態 class：`:::new`、`:::edited`、`:::ported`、`:::removed`。
- 修改顏色後執行 `python3 Tools/mermaid_preview/preview.py render`，透過 Obsidian 內建的繪圖器（Pele；1.15 之前為 Mermaid.js）於背景 Edge 繪製所有圖表類型，以便確認結果而不需逐一開啟筆記；`preview.py gallery` 則重新產生上方的圖。

---

## 自訂

| 修改項目 | 編輯檔案 |
| :--- | :--- |
| 筆記庫的功能 | `/cmd-features`，或 `python3 Tools/setup/folio.py add` / `remove` |
| 功能內容或新增功能 | `Tools/setup/features.json`（於範本中） |
| 指令規則 | `LLM/skills/<名稱>/SKILL.md`（所有連結的 agent 同時生效） |
| Agent 共用規則 | `AGENTS.md` 與 `LLM/LLM_GUIDE.md` |
| 姓名、co-author、對話語言、專案、週報檔名 | `LLM/vault_config.json` |
| 顏色 | Style Settings → Popping and Locking（色票位於 `_Meta/Theme Color Preview.md`） |
| 圖表外觀 | `.obsidian/snippets/pele-afterglow.css`（Obsidian 1.15 起）、`mermaid-afterglow.css`（較舊版本）；`preview.py render` 會檢查目前 Obsidian 使用的那一份 |
| 日誌語氣（journal） | `LLM/TONE.md`（並依據修改紀錄自動學習） |

---

## 第三方元件

- **[Popping and Locking](https://github.com/hedinne/popping-and-locking-vscode)**，作者 hedinne（MIT）：`popping-and-locking.css` 的配色與語法顏色取自此 VS Code 主題。授權全文：[`licenses/popping-and-locking-vscode.txt`](licenses/popping-and-locking-vscode.txt)。
- **[Minimal](https://github.com/kepano/obsidian-minimal)**，作者 kepano（MIT）：CSS 片段所依附的主題，需另外安裝，不包含於 repo 內。
- **[Pele](https://github.com/obsidianmd/pele)**（MIT）：Obsidian 1.15 起的圖表繪圖器，`pele-afterglow.css` 僅設定其 CSS 變數與類別。
- **[Mermaid](https://mermaid.js.org)**（MIT）：由 1.15 之前的 Obsidian 與 Mermaid ELK Renderer 外掛繪製，`mermaid-afterglow.css` 僅調整其外觀。
- **外掛**：repo 僅保存外掛設定（`data.json`、`manifest.json`），程式碼由 Folio Setup 外掛或 `Tools/setup/install_plugins.py` 從各作者的 release 下載。

  | 外掛 | 作者 | 授權 |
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
  | Hover Fit（`.obsidian/plugins/hover-fit`，程式碼保存於 repo） | 本 repo | MIT |

## 授權

MIT，詳見 [`LICENSE`](LICENSE)。第三方元件依各自授權（見「第三方元件」）。
