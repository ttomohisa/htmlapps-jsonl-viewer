# APP_SPEC.md — JSONL Viewer

## Final Help version information

- Share one version between the desktop footer and About this app. Keep the local-processing wording and the data and export behavior unchanged.

## 1. Product identity

- **Name:** JSONL Viewer
- **Version:** v1.0.6
- **Purpose:** Open local JSONL / NDJSON files, inspect records, detect invalid lines, and review top-level field presence and type consistency without uploading the file.
- **Primary users:** Developers, data engineers, AI/LLM practitioners, and anyone receiving line-delimited JSON logs or datasets.
- **Release artifacts:** `dist/index.html` and `dist/index.self-extract.html`

## 2. Successful user flow

1. Select or drop one or more `.jsonl`, `.ndjson`, `.jsonl.txt`, or `.ndjson.txt` files.
2. The browser scans the file line by line and reports total, valid, and review-needed lines.
3. Review detected top-level fields, presence rates, and mixed types.
4. Inspect the current page as a table or record list without holding all parsed records in memory.
5. Jump from an issue entry to the affected line.
6. Expand a valid Record to copy that individual JSON line, or copy valid records from the current page as JSONL, or copy/save the current page as CSV.

## 3. Functional requirements

- Multiple files in one session with tabs on desktop and a compact selector on narrow screens.
- Register supported files as separate tabs before analysis, so one failed file does not stop the remaining files from opening.
- Keep status, errors, overview, fields, issues, and data scoped to each file tab; switching tabs must never show stale state from another file.
- Allow additional JSONL / NDJSON drag and drop while files are already open.
- UTF-8 JSON Lines / NDJSON parsing. UTF-8 BOM is tolerated on the first line and reported in file information.
- LF and CRLF line endings.
- Empty lines are flagged as review-needed instead of stopping the whole file.
- Malformed JSON lines are flagged while valid lines remain available.
- Full-file analysis runs in a Blob Worker to avoid blocking the UI.
- Closing an analyzing tab cancels its scan, releases its worker/Blob URL, and continues the remaining batch. Closed queued tabs are skipped; late results cannot restore closed-file state.
- Closing the active tab activates and loads the successor page just like selecting its tab; visited tabs keep their page, view, columns, sort, and filename.
- Page reads have current-file/request ownership. Background analysis, inactive-tab removal, and obsolete read success/error/finalization cannot replace or unlock a newer page.
- Copy/save are disabled during analysis or page loading, after a read failure, and when no rows are loaded. JSONL copy additionally needs a valid record; CSV remains available for review-needed rows. Selecting a tab again retries a failed page read.
- Analysis stores checkpoints every 1,000 lines instead of retaining every parsed record.
- Page reads use the nearest checkpoint and `File.slice()` so the app only parses the requested page plus a small lead-in.
- Page sizes: 50 / 100 / 250 / 500 / 1,000.
- Direct page jump.
- Table view with current-page sort and column visibility.
- Record view with collapsible pretty-printed JSON. Top-level strings retain JSON quotes and escaping; Cell Inspector keeps its existing string-value display/copy.
- An expanded valid Record includes a localized Copy JSON button outside its disclosure summary, with the source line in its accessible label.
- Individual-record copy uses the loaded row’s original raw text without reserialization or an added newline, preserving whitespace, numeric spelling/precision, escape spelling, and duplicate keys. Existing parsing excludes the initial BOM and line terminator.
- Invalid JSON, blank, and invalid-UTF-8 records have no JSON-copy action.
- Record copy requires the same active file, generation, ready page, page size, and exact row identity. Detached stale controls do nothing. Obsolete async completion feedback is suppressed; an already-started clipboard write cannot be cancelled. A failed obsolete write must not start a fallback write. A textarea fallback that normalizes raw text (such as literal CR whitespace) must fail before copying rather than alter the record.
- Cell inspector for full strings, objects, arrays, numbers, booleans, and null.
- Top-level field statistics: presence count/rate and observed JSON types.
- Mixed types are explicitly marked.
- Non-object top-level values are represented under `__value` so they do not collide with a normal object field named `value`.
- Field statistics are capped at 500 distinct fields to protect UI/memory; the app indicates when the cap is reached.
- Issue details retained for the first 1,000 issues; the overview renders the first 50 and reports the total issue count.
- Current-page JSONL copy includes only valid JSON lines.
- Current-page CSV includes `__line`, `__status`, `__raw`, and selected fields.
- User-editable CSV output filename.
- Japanese and English UI. The accessible names of the open files region, file selector, view mode group, page number input and mobile navigation follow the selected language, including after a language switch.
- The header uses EN in Japanese and JA in English, with localized target-language names and Help labels. The version follows vMAJOR.MINOR.PATCH.
- The local-processing badge reads 完全ローカル処理 / Fully local processing. Hide it at viewport widths of 820 CSS pixels or less. Show the text and shield icon on wider screens.

## 4. Privacy and network

- Files are read only inside the browser.
- No file data is uploaded or persisted by the app.
- No analytics, telemetry, external API, CDN, or runtime network dependency.
- CSP keeps `connect-src 'none'`.
- Blob Worker is allowed because analysis runs locally from code embedded in the same standalone HTML.

## 5. Non-goals for v1.0.6

- Editing or repairing JSONL in place.
- Saving a repaired full file.
- JSONPath / jq-style query execution.
- Full-file sorting or filtering.
- gzip-compressed `.jsonl.gz` / `.ndjson.gz` input.
- Schema validation against JSON Schema.
- Deep schema inference for nested object paths.

## 6. UX

- Keep the same Data Viewer-series layout established by DBF Viewer.
- Empty state clearly asks for a JSONL / NDJSON file.
- Overview shows file size, total lines, valid lines, and review-needed lines.
- On smartphones, Overview / Fields / Data are separate bottom-tab pages to avoid a long stacked screen.
- The data table scrolls inside its container; the page itself must not horizontally overflow at 320px.
- Technical parser messages are secondary detail; the primary UI says that a line cannot be parsed as JSON.
- Problem lines never make valid lines unavailable.

## 7. Performance expectations

- A large file is scanned in 1 MiB chunks in a worker.
- Parsed record objects are not retained for the entire file.
- Checkpoint memory grows approximately with line count / 1,000 rather than line count.
- Only the current page is materialized as parsed JavaScript values.
- At most 500 field summaries and 1,000 issue details are retained.

## 8. Browser target

Current stable Chromium, Firefox, and Safari where File API, Blob Worker, TextDecoder, and modern JavaScript are available. Direct `file://` opening is a distribution requirement.

## 9. Acceptance criteria

- Valid UTF-8 JSONL loads and displays.
- `.ndjson` loads identically.
- Invalid JSON and blank lines are counted and navigable without failing the file.
- UTF-8 BOM + CRLF is accepted.
- Mixed types appear in Fields.
- Primitive/array top-level values appear under `__value`.
- Table / Record switching works. Record string JSON is correctly quoted/escaped.
- Table, Record, Cell Inspector and CSV distinguish the integer literal `-0` from `0`, including top-level values and numbers nested in objects or arrays. Both count as integers and sort as equal, preserving their input order. Fractional and exponent forms still use JavaScript Number semantics.
- Individual valid-record copy preserves original line text; stale controls and stale clipboard feedback are rejected. Clipboard failures do not show success.
- 50 / 100 / 250 / 500 / 1,000 row paging works.
- Current-page CSV and valid-line JSONL copy work.
- Multiple files, Japanese/English, help, dialogs, mobile tabs, and CSP remain functional.
- Switching between Japanese and English updates the accessible names of visible controls on desktop and at 320px without changing the active file or page.

## 10. File/page phases

- Queued / analyzing: clear the prior preview and disable page export.
- Loading: materialize only the active file’s page, clear old rows, and keep export disabled.
- Ready: show the current rows and enable applicable exports. An empty file remains non-exportable.
- Read error: show the file-scoped error without old rows; reselecting the tab retries.
- Closing / switching: invalidate obsolete reads, preserve completed pages, and activate the successor when present. Closing the last tab returns to the empty state.

## Responsive dialog and keyboard regression (v1.0.2)

- Help, Columns, and Cell Inspector use the available dynamic viewport height with a fixed header and shrinkable scrolling body. Keep the existing narrow bottom-sheet and safe-area behavior.
- Opening a modal locks background scrolling; dismissal retains the native dialog focus-return behavior.
- Keyboard sorting restores focus to the same field button after table rendering. Sorting and source-order CSV export semantics stay unchanged.
- Preserve the shared shield/check icon before the localized fully-local-processing label.

## v1.0.3 data integrity and accessibility fixes

- Preserve exact digits of unsafe integer literals (also nested and top-level) in preview and CSV; support numeric sorting of such integers. Fractional/exponent-form numbers retain Number semantics.
- Never treat user-supplied CSV strings or field headers as spreadsheet formulas; CSV protection may add an apostrophe while source JSONL remains unchanged.
- Produce unique CSV headers when source field names collide with metadata columns.
- Keep top-level primitive/array `__value` statistics separate from a real object field named `__value`, including table/CSV access and sorting.
- Nested file-tab close buttons remain keyboard-activatable without triggering the parent tab's Enter/Space handler.
- Document correct Release download links in both README translations.

## v1.0.3 follow-up: copy, display and release

- Intro and dropzone use concise Japanese and English copy while preserving JSONL / NDJSON support.
- Remove both detailed file lifecycle paragraphs from the Help dialog in both languages; preserve underlying cancel, retry and export safeguards.
- Header title typography stays the same on Japanese/English toggles, with an explicit fixed font size and no browser text inflation.
- After a pull request is merged into main, validate the exact merged commit and create an immutable SemVer tag and a GitHub Release with the readable HTML, self-extract HTML, ZIP and SHA-256 checksums. Never run PR code in the write-token release job. Skip versions that already have releases.

- On phone widths (up to 620px), show the introductory hero only on Overview; hide it on Fields and Data. On desktop, the hero remains visible regardless of selected phone tab.
- Pin the header's Latin title font family, size, and weight so switching between Japanese and English does not visually change the unchanged app name.

## v1.0.3 field filtering and responsive export

- In Fields and Columns, provide a field-name substring search (case-insensitive) with English/Japanese labels, result counts, and a distinct no-matches state. The search filters only the visible UI and never changes data or column visibility by itself.
- Preserve the Fields query within each open file, reset the Columns dialog query whenever it reopens, and preserve all checkbox states while filtering. “Show all” applies to every field regardless of the active search.
- On phone widths up to 620px, begin with Copy & save collapsed; allow users to expand/collapse using an accessible button. Keep the panel always visible on wider screens, with the same original CSV/JSONL controls, filenames, and output scope.
- Verify source and built standalone artifacts, JA/EN, mobile/desktop, actual Worker-loaded sample files, filtered checkbox selections, CSV download, and no runtime network requests.

## Final review fixes (v1.0.3)

- Missing fields with JavaScript prototype-related names (e.g., `toString`, `constructor`, `__proto__`) return absent/blank rather than inherited Object values; explicit own fields still show their actual JSON data in table and CSV.
- On mobile, the file selector has a 42px close button with a contextual accessible name for the active file, matching the desktop tab's close behavior. Closing the last file returns to the empty state; closing an active analyzing file remains cancellable.
- Cover both behaviors with regression tests against actual standalone artifacts.

- Closing the final file resets the mobile section to Overview, so the empty-state hero is visible and the next opened file starts in Overview.

## Offline application information

- Keep the app title, language switch and Help in the header. Use the desktop footer for the version, the app license and the configured GitHub link. At 820 CSS pixels or less hide the informational footer, preserving controls and operational notices.
- Finish Help with a collapsed **アプリ情報 / About this app** section. Show the same release version, a UTC build timestamp and the original license. Keep the source address readable offline. A repository link opens only at the user's request.
- Copy only the public app name, version, build time, variant and source revision when available. If clipboard access fails, offer the same text for manual copying. Never read the clipboard or include file paths or user input in this operation.
- Test both languages with a keyboard, a narrow viewport and a clean offline browser. Verify the last line of the license is reachable, Escape closes Help and keyboard focus returns to the trigger.
- Keep `src/app-info.json` aligned with `LICENSE`, the repository configuration and the actual distributed components. The builder reads these files locally through `scripts/expand-app-info.ps1`. Review the original attribution, license, notice, applicable source and distribution terms before changing a component or its recorded digest. Bundled text hashes use UTF-8 without BOM, trimmed and with LF line endings.

## v1.0.4 — Interaction requirements

Opening a JSON Lines file now uses the visible picker for keyboard input. Tab skips invisible controls. Enter or Space opens the picker once.

## v1.0.5 — Interaction requirements

Use Tab to reach the file name and its close button separately. Focus stays in the file list when you switch files or close one of several files.
