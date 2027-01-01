# Changelog

## v1.0.6

- Match screen reader labels for open files, view mode, page number and mobile navigation to the selected Japanese or English UI.
- Preserve the integer literal `-0` in Table, Record, Cell Inspector and CSV, including nested values. Numeric sorting treats `-0` and `0` as equal.
- Correct the release history and document the 820px cutoff for the local-processing badge.

## v1.0.5 - 2026-12-27

- Use Tab to reach the file name and its close button separately. Focus stays in the file list when you switch files or close one of several files.

## v1.0.4 - 2026-12-26

- Opening a JSON Lines file now uses the visible picker for keyboard input. Tab skips invisible controls. Enter or Space opens the picker once.
- Place the version and app license in the desktop footer. Make version details, source and the license available offline in Help on phones and desktops.
- Add a version-only copy action with a manual fallback when clipboard access is denied.
- Hide the footer and local-processing badge at viewport widths of 820 CSS pixels or less.

## v1.0.3 - 2026-11-16

- Recover post-merge release creation by triggering on trusted `main` pushes with a main-only manual retry, and enable manual cleanup of a closed PR preview. Preserve the separated read-only packaging and write-enabled publishing jobs.
- Move the footer version to the end of Help and keep it hidden on phones.
- Preserve integer literals larger than JavaScript's safe integer range in Table/Record previews, nested cells and CSV, including exact integer sorting.
- Protect CSV strings against spreadsheet formula interpretation and disambiguate conflicting CSV header names.
- Separate the virtual `__value` field from a real object field; fix file-tab close button keyboard activation.
- Fix English/Japanese README standalone download links and align metadata.
- Add data-integrity regression coverage.
- Simplify the Japanese/English introductory copy and file-picker explanation, remove two internal lifecycle notes from Help, keep the header title size consistent across languages, and hide the fully-local badge on phones.
- Publish a verified standalone ZIP, both single-HTML variants, checksums, a version tag, and GitHub Release after a PR is merged into main.
- Use a consistent Latin title font in both languages, and show the mobile intro only on the Overview tab.
- Add a case-insensitive field-name filter to the Fields table and Columns selector, preserving column checkboxes and saved per-file visibility.
- Make the copy/save controls expandable on phones while keeping the desktop layout and export semantics unchanged. Add source and browser regressions.
- Fix missing values for JSON fields named `toString`, `constructor`, `__proto__` and related JavaScript prototype names showing inherited values; preserve explicitly present fields. Restore the ability to close the active file on mobile and test the empty/successor states.
- Restore the Overview screen and its hero when the last file is closed from mobile Fields/Data.

## v1.0.2 - 2026-10-10

- Bound Help, Columns, and Cell Inspector to short viewports and keep scrolling inside the dialog body.
- Prevent modal backdrop scrolling from moving the page.
- Retain keyboard sort-button focus after rerendering without changing sorting or source-order CSV semantics.
- Add dialog, shield-badge, and keyboard-focus regression coverage; preserve the existing shield/check badge.

## v1.0.1 - 2026-10-06

- Standardize local-processing badge and EN / JA header controls with localized target-language names and Help titles.
- Synchronize canonical metadata and standalone header versions at v1.0.1.
- Add header regressions for source, readable, root download, and decompressed self-extract variants; preserve data behavior and responsive visibility.
- Add per-record Copy JSON in Record view, preserving the original valid line text and rejecting stale file/page actions and feedback.
- Fix top-level Record strings losing their JSON quotes and escapes, while preserving Cell Inspector string behavior.
- Add synthetic record-copy, clipboard-failure, lifecycle, and release-variant regressions with English/Japanese labels and help.
- Load the newly active file page when closing a tab, including files analyzed in the background. Preserve visited-file settings.
- Keep copy/save unavailable while a page is pending or failed; ignore stale page-read callbacks and preserve active reads when an inactive tab closes. Add source-level lifecycle and release-parity regression checks.
- Fix closing an analyzing file leaving the rest of a multi-file batch waiting indefinitely. Release cancelled worker URLs, skip closed queued files, and ignore late cancelled-worker callbacks.

## v1.0.0 - 2026-09-04

- First stable release.
- Finalize the shared Data Viewer-series UI and per-file tab state handling.
- Verify multi-file loading, invalid-file isolation, paging, Cell Inspector, CSV export, Japanese/English UI, and mobile layout.
- Finalize the Browser Kitty `#16624F` labeled-file + magnifier SVG icon and favicon.
- Refresh release documentation and Japanese/English screenshots.

## v0.1.6
- redesign the Viewer icon as a labeled file with a magnifying glass
- use Browser Kitty primary color `#16624F` for the app icon and favicon
- keep the header icon and `assets/favicon.svg` visually consistent

## v0.1.5
- update the app icon and favicon to make the file type easier to recognize
- add a viewer-style magnifier motif while keeping the Browser Kitty look

## 0.1.4

- Register supported files before analysis and keep the first newly added file active during batch loading.
- Show unsupported/gzip notices as transient messages instead of overwriting the active file status.
- Allow files to be dropped anywhere in the app after a file is already open.
- Restore file-tab activation after the batch-registration refactor so each JSONL tab switches independently.
- Align remaining Japanese byte/field/item count wording with the rest of the Viewer series.

## 0.1.3

- Scoped analysis and page-read errors to each file tab
- Prevented background file failures from replacing the active tab status

## 0.1.2 - 2026-09-03

### Fixed

- Fixed the embedded favicon data URI so the favicon is displayed correctly.
- Restored the DBF Viewer-style file tabs instead of rendering a nested default button inside each tab.
- Kept tab switching keyboard-accessible and prevented the close button from activating the tab.

## [0.1.1] - 2026-09-03

### Fixed

- Restore the template-required `schemaVersion: 1` and schema reference in `dependencies.lock.json` so `build-standalone.ps1` can run.
- Restore the schema reference in `dependencies.json` to match the current htmlapps-template format.


## [0.1.0] - 2026-09-03

### Added

- Initial JSONL / NDJSON Viewer implementation.
- Worker-based full-file line analysis with 1,000-line checkpoints.
- Invalid JSON, blank-line, UTF-8 BOM, LF, and CRLF handling.
- Field presence and type-mix summary.
- Table and Record views with paged local reads.
- Current-page CSV copy/download and valid-line JSONL copy.
- Multi-file session, Japanese/English UI, mobile bottom navigation, and fully local standalone design.
