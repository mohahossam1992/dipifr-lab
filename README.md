# DipIFR Lab — June 2027

Independent English-question / Arabic-interface practice app, prepared for Mohamed Hossam. Original educational draft; not endorsed by ACCA, the IFRS Foundation or Efham IFRS / Sameh Zidan. Not a complete exam question bank or an independently reviewed course.

## Start
Open `index.html` directly in a modern browser. No installation or API key is required. For updates, serve the folder with `python -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000`, or enable GitHub Pages on the main branch/root.

## Included content
- 1652 practice instances: **114 original written scenarios, 1500 numerical variants generated from 30 original templates, and 38 multiple-choice concept checks**. These are not 1652 independent past-exam questions. Exact prompt duplicates are checked; number variants are explicitly labelled as variants.
- 38 topic labels, including consolidation/control, accounting standards, ethics, the conceptual framework and sustainability. Coverage is introductory and uneven; no claim of covering every syllabus learning outcome.
- Three original timed mocks (A, B, C), each four compulsory 25-mark questions / 195 minutes. Select a paper before starting; each attempt snapshots its questions and saves a separately named result.
- A learning tab with 38 original Arabic teaching overviews, 76 worked examples, concept flow diagrams, selected numeric visualisations and a separate read-lesson tracker. These are introductory/intermediate learning notes, not exhaustive standard-by-standard textbooks.
- 38 supplementary MCQs show the correct answer and explanations for every alternative immediately after the first choice. The first choice is locked for that attempt and is used for scoring when saved. MCQs are not the live DipIFR exam format.
- Exact-result numeric scoring, visible formula workings after submission, and rubric-based self/teacher assessment for written responses. There is no AI examiner or automated semantic grading.
- A local answer history, latest-attempt completion/mastery statistics, bookmarks, configurable topic order and JSON backup/restore.
- A text-only workings grid and safe arithmetic calculator. This is not the official ACCA interface or a full spreadsheet engine.

## Progress definitions
Completion = distinct practice questions with saved assessments / questions currently in the bank. Mastery = questions whose latest saved practice assessment is at least 70% / questions in the bank. The 70% value is an internal study target, not an ACCA rule. Mock and external-paper results appear separately and do not inflate question-bank completion. Self-assessed marks influence mastery and mock totals. A 50% mock total is compared with the published exam pass threshold but is not a prediction of a real result.

An exam has an absolute deadline; refresh/closing the page does not pause it. Client-side timers are for practice, not proctoring. Repeating a selected mock produces the same questions; choose A, B or C for different original scenarios. Answers are included in the downloaded source and can be inspected by a determined user.

## Sources and rights
`bank.json` contains the resource catalogue, original questions and original solutions. Official ACCA exam/syllabus links, three open-textbook catalogue links, and user-selected Sameh Zidan links are provided externally. No ACCA or Sameh Zidan questions, teaching files, logos or course content have been copied into the bank. Prior examinations are not automatically current with the June 2027 syllabus. Some open textbooks compare IFRS with Canadian ASPE and may use older standards: verify the exact edition and licence before importing any exercise.

The publicly visible Sameh Zidan website does not document a complete lecture order. The app therefore supports user-configurable ordering and links to his official CBE/MCQ platforms; it does not claim to reproduce his teaching method.

Reference scope: ACCA Dec 2026–June 2027 syllabus and examinable documents. A standards list is a scope reference, not proof that every original draft solution has been independently technically reviewed.

## Automatic updates
`refresh_sources.py` uses only Python standard-library HTTP requests and HTML parsing. It checks four fixed public publisher pages and writes **link metadata only** to `sources.json`. It preserves the last catalogue on errors and records status per page. It does not fetch paid material, scrape past exam text, generate verified new solutions or automatically change the syllabus.

`.github/workflows/update-sources.yml` schedules this monitor daily. After GitHub Actions is enabled, successful runs commit updated source metadata. Public repository schedules can be delayed or suspended by GitHub; inspect Actions. Some ACCA session selectors are dynamic and cannot be fully indexed by this basic monitor; the official catalogue link remains available. A successful check means the index page loaded, not that every target PDF is accessible or academically current.

The hosted app checks `bank.json` and `sources.json` at load and every six hours while open. New reviewed questions must first be added to bank.json by a maintainer, with origin/licence/marking validation and an updated version string. It defers bank replacement during an active mock. Offline HTML uses its embedded snapshot. Run `python build.py` to embed an updated bank, UI and engine into the portable index.html.

## Privacy and backup
Answers and progress are saved in browser localStorage and are not deliberately sent to a server. Visiting resource links and update checks make ordinary network requests. There is no login, cross-device sync, analytics or externally hosted JavaScript library. LocalStorage is not encrypted. Do not enter client financial data. Export JSON backups before clearing browser data; import replaces the existing state after confirmation.

## Development validation
- `node tests/test_engine.cjs`
- Optional DOM checks: `npm install` then `npm test` (jsdom is a development dependency only)
- `python -m unittest discover -s tests -p 'test_*.py' -v`
- `node --check ui.js`
- `python build.py`

Tests cover numeric keys, the mock mark totals, a consolidation balance cross-check, parser edge cases, scoring, timer arithmetic, latest-attempt metrics, and resource-monitor allowlists/error preservation. They do not constitute independent IFRS review.

## Publishing
Create a public GitHub repository, upload the project contents, and enable Pages: Settings → Pages → deploy from branch `main`, folder `/ (root)`. Open Actions to inspect or manually run “Check study resource links”. The browser-only prototype can also be run locally without publication.

## Contributing
Use only original or explicitly licensed content. A new question should identify its source and edition, syllabus session, standard, type, maximum marks, numeric tolerance or rubric and reviewer status. Do not describe generated numeric variants as independent exam papers. Technical review by an experienced DipIFR tutor is welcome. Keep credentials, student backups and paid course materials out of commits.

## License
Original code and original question content: MIT (LICENSE). External publisher materials retain their own licences and are not relicensed by this repository.
