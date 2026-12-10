# Checking solutions

## What is evaluated

Only tasks with a supported declarative adapter are executable. The final-submission adapters cover three legacy authored regression projects: Biblioteka szkolna, Kalkulator warsztatów and Klub planszówkowy. These are no longer offered as new learner assignments. All current public practical assignments are original CKE INF.03 papers with catalogue-only support for final submission. Their cumulative learning guides can check individual supported steps as described below; that does not certify the completed exam paper.

Checks inspect expected files, rendered DOM and computed CSS, fixed JavaScript behaviour, PHP output, MariaDB query results and selected image metadata. PHP/SQL run in the exam database environment, never in the platform PostgreSQL database. Correctness is based on requirements and behaviour, not byte-for-byte similarity with a model answer.

Prepared fixtures contain multiple valid implementations and specific defects. Additional database probes help distinguish a live query from hardcoded output. Private checking specifications and fixtures are excluded from the public bootstrap. An open-source self-study platform cannot prove that a learner did not inspect its code or use outside assistance.

Structural checks have a limited meaning. In the workshop project, separate criteria confirm table content, three data rows, header cells and a caption. They do not establish that every price belongs to the correct course or that headings and labels make sense. Library and club checks use the trusted task database; they do not prove that the learner imported their own submitted SQL file correctly. These requirements, HTML escaping and other unchecked implementation details are listed in each project's manual review criterion. For the club project, that review also includes the aggregate column alias and body text colour.

## Result semantics

Each criterion is `passed`, `failed`, `manual`, `unchecked`, or `error`. The report includes evidence and a next step, plus confirmed points, checked points and total possible points. An overall percentage is emitted only when every criterion has a conclusive automatic result. The initial projects include manual review criteria, so a partial report deliberately has no overall percentage.

An infrastructure failure is a failure to assess, not a failed learner criterion. Official criteria, additional educational checks and AI explanations are separate concepts. All current project criteria are original educational criteria, not official CKE scoring.

## Cumulative learning checks

Guide revision 3 works on the same local project files used by the editor and final submission. File presence and supported HTML requirements are checked locally. CSS checks use a script-disabled, isolated document to read selected computed properties. These checks confirm only their stated property; they do not establish visual equivalence with the original paper. PHP, SQL, graphics editing, source-archive contents and unsupported requirements retain an explicit manual checklist.

Dynamic JavaScript uses five fixed server adapters. The existing revision-3 adapters remain `kursy-calculator` for `calculator/calculator-check` and `smoki-tabs` for `tabs/tabs-check`. New revision-1 guides bind `runtime/runtime-check` to `firma-contact`, `salon-calculator` or `chat-messages`, each for its exact task and entry filename. They inspect observable behaviour without requiring particular function names or arbitrary element IDs.

Firma checks both consent branches, current values on repeated submissions, Polish uppercase names, a visible line break, red/Navy paragraphs below the rule and reset. Salon exercises all 16 subsets of prices 45/30/20/50 and repeated deselection. Chat checks preservation of earlier messages, both authors, original nine responses, participant presentation and scrolling the new message into view. Reaching the absolute scroll limit is not required when `scrollIntoView` already exposes the message. Uncontrolled random selection without complete observed coverage is reported as manual. Required source-code organisation, meaningful variable names, graphics and exact visual resemblance remain manual checks. These are educational results, not official CKE criteria or a full-paper score.

The dragons adapter extracts static HTML from `smoki.php` using the PHP parser, then serves a private HTML entry. Uploaded PHP is never executed in this JavaScript check. Generated PHP output is therefore outside its coverage; templates with more than one million characters require manual checking. No JavaScript adapter evaluates SQL. The adapters and commands are compiled into the platform: guide editors and students cannot supply executable checker code.

The API uses these endpoints:

- `POST /api/v1/attempts/:id/study` with `{token, guideVersion?}` retrieves an authorized guide revision. Omitting the version selects the latest revision for that task; a started local project pins an explicit version.
- `POST /api/v1/attempts/:id/study/checks` accepts `{token, guideVersion, activityId, projectRevision, files}` and returns `{id, token, status}`. `activityId` combines the step and activity IDs with `/`.
- `GET /api/v1/study/checks/:id` requires `X-Check-Token` and returns job status and, when ready, its report.
- `POST /api/v1/study/checks/:id/ack` with `{token}` deletes a completed or failed temporary result after local receipt.

Mutations retain the guest CSRF boundary. Every request verifies the attempt secret, expiry, task revision, guide revision and supported activity. An unfinished `Egzamin` attempt cannot retrieve teaching material or create an educational check. A check does not close the attempt or overwrite its files. Exact repeated submissions recover the existing job and secret, while an in-flight job prevents another runtime check for the same attempt.

`StudyCheckJob` is separate from final `CheckJob`, because one project can undergo many educational checks before submission. Both tables share the same queue limit of 20 waiting jobs, one running worker slot, master checking switch, execution-profile heartbeat and sandbox limits. When the runtime is unavailable, the API returns an explicit unavailable response and the interface offers manual review; it does not silently run JavaScript with weaker isolation.

Reports carry the guide/activity identity, submitted project revision and a SHA-256 hash of canonical project files. The browser must not apply a result to code edited after submission. Study results are `passed`, `failed`, `manual`, `unsupported` or `error`, with evidence and advice; they have no points or overall percentage. A worker timeout or infrastructure failure produces a failed job rather than an invented learner grade.

Source files are deleted after processing, including failure paths. Temporary jobs/reports expire after 24 hours or are deleted on acknowledgment; API maintenance also cleans expired queued/completed jobs while the worker is offline. Worker restart recovery removes stale execution environments. Long-term files, checkpoints and reports remain in the learner's IndexedDB. A fresh temporary ticket for an expired unfinished learning/training session does not change that local project or extend an exam deadline.

## Upload boundary

The API accepts project files or one ZIP. Limits are 10 MiB compressed upload, 50 MiB extracted content and 500 files. Paths must remain relative to the project. Traversal, absolute paths, duplicate/conflicting names, links, nested archives and unsupported file types are rejected. Uploaded environment definitions are never executed. Limits are enforced while reading, not only trusted from archive headers.

The current submission path supports ZIP, not arbitrary archive formats. Linked original 7z files are catalogue resources and are not executed by the importer. A learner using a downloaded source package can prepare the required project files and submit them as ZIP.

## Execution boundary

The trusted worker claims at most one job at a time using PostgreSQL locking. It loads the immutable task revision, constructs fixed sandbox arguments and does not accept uploaded Dockerfiles or installation commands.

The sandbox image contains PHP 8.4, MariaDB 11.4, Chromium and the trusted check controller. PHP, MariaDB and Chromium use distinct unprivileged users; the small controller has the container-local capabilities required to start those processes. The source mount and root filesystem are read-only. Writable scratch areas are bounded tmpfs. There is no platform secret or Docker socket inside the sandbox.

The checking specification, including expected query results, reaches the controller on standard input. It is not mounted as a file, because learner PHP could read a mounted file. The MariaDB command-line client interprets `\!`, `system` and `source` inside SQL text as its own commands. Every client invocation therefore uses `--sandbox` and a dedicated unprivileged user rather than the controller's identity. A learner query containing such a command is a failed criterion with an explanation, not an infrastructure error. Keep both properties when adding a code path that passes learner text to the client.

Learner PHP connects as `root` with an empty password, as the examination papers require, so MariaDB privileges do not confine learner code; the container does. Before each database-backed criterion the controller drops every non-system schema, whatever its name, and reapplies the task seed. The platform's own comparison queries run as the `SELECT`-only `check_reader` account.

The sandbox has no external network; services needed by the check communicate inside its own environment. Initial limits are one CPU, 2 GiB memory including swap ceiling, 256 processes, a 120-second host deadline, a shorter in-container deadline and a 1 MiB host output limit. These are bounds, not a VPS sizing recommendation.

The 120-second deadline limits the command executing user code. Before it starts, each trusted Docker `info` and image-inspection probe has its own 30-second timeout, allowing Docker Desktop to respond under host load. Cleanup has a separate 10-second control-command timeout. The global worker lease is 240 seconds so preflight, execution and cleanup remain within the same occupied slot; this does not grant user code 240 seconds of runtime.

The worker removes the container and temporary source tree in cleanup paths. It also handles expired job leases after a restart. Source files are removed after processing; reports expire or are acknowledged separately.

## Practice database without a server

In Nauka, the "Baza i PHP" view also offers an approximate practice database (`apps/web/src/sql-practice.ts`, `SqlPractice`). It is meant for the public site, where server runs are disabled. **Nothing is executed.** The learner's last statement is parsed and compared with a reference statement assembled in the browser from the course step's own example code. That code is the same material shown in Pomoc, already delivered with the guide; no new answer key is added and the web app still does not import the content package. A SELECT and its later `WHERE`/`JOIN` fragments form one query; an expression such as `FLOOR(AVG(x)) AS …` replaces the column it wraps.

The comparison is structural:

- for SELECT it compares columns (aliases resolved, order only noted), required column aliases, `DISTINCT`, tables, join and filter conditions as one set (`JOIN … ON` equals a comma join with `WHERE`; sides of `=` and comparisons may be swapped; `a = 1 OR a = 2` equals `IN`), `GROUP BY`, `HAVING`, `ORDER BY` and `LIMIT`;
- for `CREATE DATABASE`, `CREATE USER`, `GRANT`, `INSERT` and `ALTER TABLE` it compares the named parts.

Differences become Polish hints (`SELECT *`, missing join condition, missing filter, extra columns, wrong privileges). A match is labelled "zgodne z przygotowanym wariantem" with the course's expected-result questions, never as a score; another correct solution is possible and must be checked in XAMPP. Steps that happen in the interface (unpacking, importing) have no reference. A separate lint flags common `kwerendy.txt` mistakes without a reference: missing semicolons between statements, `SELECT *`, unjoined tables, `= NULL`, and `LIKE` without wildcards.

Table structure and up to 200 rows per table are read from the learner's own `.sql` file without executing it. The view is not offered in Trening, Egzamin or a closed attempt. The server runner below it is unchanged.

## Learner-initiated runs

`runPlayground` in `packages/checker` executes a learner's own database and code. It returns the observed results for the learner to compare with the paper. **Baza i PHP** offers it for papers whose technologies include SQL or PHP.

One run is one throwaway container. The controller (`infra/sandbox/run.mjs`) creates the chosen database, imports the learner's `.sql` project file, executes their statements in order and optionally requests one page with `GET` or `POST` fields. Each request starts with a fresh import. Tests use synthetic dumps and pages.

The database and server default to `utf8mb4`, so a dump without an explicit table character set still imports Polish text. Chromium is not started. Statements go through a protocol connector rather than the command-line client, so client commands are ordinary syntax errors; the dump goes through the confined client described above. A failed import stops the run and reports MariaDB's message. A learner mistake — a syntax error, a wrong database name in PHP, a page that never finishes, a server the learner shut down — is reported as the outcome of that run, not as an infrastructure failure.

The dump limit is 2 MiB. One run accepts up to 30 statements of 8192 characters, with five seconds per statement and 15 seconds in total. Results are bounded to 200 rows, 50 columns and 4096 characters per cell. The page request has ten seconds, a 512 KiB output limit and at most three redirects to existing pages on the sandbox origin. `LOAD_FILE`, `INTO OUTFILE` and `LOCAL INFILE` have no usable target. The container has 768 MiB of memory, one CPU, 128 processes, a 384 MiB scratch area and a 60-second host deadline, with the same network, capability and read-only settings as a check. The table summary after an import is read through the `SELECT`-only account restricted to the learner's database.

Measured on Docker Desktop with runc: about 1.4 seconds for an ordinary run and roughly 155 MiB sampled peak. That is a development measurement, not a figure for the public host or for gVisor.

The API exposes runs through three endpoints:

- `POST /api/v1/attempts/:id/runs` accepts `{token, projectRevision, run, files}` and returns `{id, token, status}`. `run` is `{database, dumpPath, sql, php}`. A non-null `php` carries `{entry, method, fields}` and an optional `query` for POST URLs. Both lists preserve order and repeated names. Together they allow 20 named pairs with at most 2000 characters per name or value.
- `GET /api/v1/runs/:id` requires `X-Run-Token` and returns the status and, when ready, the result.
- `POST /api/v1/runs/:id/ack` with `{token}` deletes a completed or failed run after local receipt.

A run needs a valid attempt secret for an open practical paper whose technologies include SQL or PHP. The API checks submission and the exam deadline again when it queues a job. An already accepted run can still be read with its result token. In an open **Egzamin**, the workbench shows the execution output from the learner's files.

Runs are off by default. They require the `runtimeRunsEnabled` setting in addition to `checkingEnabled` and a live worker heartbeat; the bootstrap reports this as `features.runsAvailable`. Site-only initialization forces the setting off. When unavailable, the API answers 503 without creating a job.

`SandboxRunJob` is a third job table sharing the queue limit, the single worker slot and the execution profile with both kinds of check. One run per attempt may be in flight; an identical repeated request recovers the existing job. Its input is stored in the job row rather than in the shared data directory, so the worker does not need the API's filesystem. Only text files are kept, at most 4 MiB in total; images are dropped because they are not needed to execute SQL or PHP. The worker clears the input when the run ends, successfully or not. Results expire after 15 minutes or on acknowledgment, and API maintenance removes expired rows while the worker is offline. Submissions are limited to 30 per hour for one address. Metrics record counts and durations only; statements, pages, dumps and results are never written to logs or events.

In **Baza i PHP**, choose the database name and pick or load a `.sql` file into the local project. The importer reports a Windows-1250 conversion when the file is invalid UTF-8. **SQL** runs the CodeMirror selection or the complete draft. **Strona PHP** opens a saved PHP or HTML file. Use **Żądanie ręczne** to supply named fields and execute the SQL draft before the page request.

In **Poziomy rzek** v1 in **Nauka**, import the paper's dump and select query 3, then choose **Porównaj wynik zapytania 3**. The worker runs a fixed reference immediately after the import and compares it with the learner's result in the same job. Row order is immaterial and duplicate rows count. The comparison accepts alternative SQL and canonical column names in a different order. It reports missing columns when the names identify them, missing and extra rows, or why comparison was unavailable. An import failure, incomplete result or multiple statements cannot produce a match. The learner can review syntax and execution errors in the ordinary run output. Review the paper's other conditions using the PDF.

### Limited public runtime pilot

For a dedicated Linux pilot, use `compose.yaml` with `infra/compose.public.yaml` and set `PUBLIC_RUNTIME_PILOT=true` in the environment of Compose. Use a separate project name, database volume and data directory from the public site. Set both `DATA_DIR_HOST` and `PUBLIC_DATA_DIR_HOST` to that absolute Linux directory so the base configuration and the override resolve together. The API advertises the scope and accepts new SQL/PHP jobs only for **Poziomy rzek** in **Nauka**. In this configuration the API disables new grading and JavaScript study checks. The standalone `compose.site.yaml` serves the ordinary public site without the worker.

Follow the [host verification](verification.md#prepared-linux-public-profile) before setting `PUBLIC_SANDBOX_VERIFIED=true`. When the worker is ready, enable `checkingEnabled` and `runtimeRunsEnabled` in the pilot's admin settings. Exercise a successful import and SQL comparison, a PHP form POST, a query error, and cleanup after a timeout. Start with the existing single running job and a 20-job queue. On the pilot host, record wait time from job creation to `startedAt`, execution time and completed, failed and rejected counts during a bounded burst of synthetic attempts. Check the public site's health alongside the burst. Approve a higher load only using target-host measurements. To pause new pilot runs, clear `runtimeRunsEnabled` in the pilot's admin settings. The browser offers local XAMPP instructions when a worker is unavailable.

The returned HTML uses images and styles from the saved project. A trusted script in the opaque-origin frame captures explicit clicks and native submit events, including keyboard submission. The preview supports project links and URL-encoded text forms. CSP blocks direct frame requests, and the parent verifies the current frame and resolves targets to known PHP or HTML files before calling the API. To exercise learner scripts, switch to **Podgląd JavaScript**. This mode uses the ordinary isolated preview with no PHP action bridge.

Changes to project files or database settings require opening the page again before using the preview's forms. Draft inputs stay in browser storage. Results stay in memory for the current workspace and survive switching views. `widok=baza` provides a direct link and existing backups keep their format. When `features.runsAvailable` is false, the workspace gives local XAMPP instructions.

## Local and public profiles

`local-development` uses ordinary Docker Linux containers on a loopback-only development system. Docker Desktop with WSL2 supports Windows development. This profile is for development and own examples; it is not evidence that arbitrary public uploads are safely isolated.

`public-sandbox` requires the `runsc` runtime, cgroup v2 and Docker-reported CPU/memory/process-limit support. It also requires an explicit environment verification flag. Missing runtime support fails closed; there is no silent fallback from gVisor to runc.

The public profile has **not been certified on the unknown target VPS or by the Windows development environment**. Before enabling it, test real limit enforcement, PHP/MariaDB/browser compatibility, host/network isolation, cross-job isolation, archive attacks, runaway processes, output exhaustion, restart cleanup and queue overload. Merely setting `PUBLIC_SANDBOX_VERIFIED=true` is not such a test.

## Adding a check

Extend the fixed checker whitelist and implementation together. Add a meaningful positive case, at least one alternative correct implementation where allowed, and a focused negative case. Keep sensitive evaluator state outside the student's permissions. Return `manual` or `unchecked` for requirements that cannot be reliably proven, and make the limitation visible in Polish.

## Paper images in the Projekt tab

The "Grafika z arkusza" panel compares the learner's own image files with the paper's image requirements (catalogue revision 5). It runs entirely in the browser on files already stored in the project; nothing is uploaded or executed.

- Name: matched like the hand-in list, so a letter-case difference is reported and a name printed without an extension accepts any extension.
- Format: read from the file's bytes (PNG, JPEG, GIF), not from its extension; a renamed file is reported.
- Size: exact sides must match exactly; a side that must follow the original's proportions is accepted within ±5 px, as the marking criteria allow.
- Transparency: the file must be able to store it (PNG alpha or `tRNS`, GIF transparent colour), and at least one corner pixel of the decoded image must be fully transparent.
- Animation: frame count and the delay of every frame from the GIF's graphic control extensions.

What the image shows (text, colour, crop, mirroring) is not judged; the panel says so. The result is guidance for the learner, not a score.

## Marking criteria in the exam report

Catalogue revision 6 adds a paper's official marking criteria row by row (`criteria` on the catalogue entry). Eleven papers have a record: Poziomy rzek (INF.03-03-24.06-SG, 39 rows), Chat (INF.03-02-24.06-SG, 40 rows), Firma IT (INF.03-01-24.01-SG, 42 rows), Salon kosmetyczny (INF.03-05-24.01-SG, 35 rows), Motocykle (INF.03-01-24.06-SG, 35 rows), Kursy komputerowe (INF.03-01-25.01-SG, 40 rows), Systemy liczbowe (INF.03-06-25.01-SG, 40 rows), Panele podłogowe (INF.03-02-25.01-SG, 40 rows), Wędkowanie (the official example, read from the matching INF.03-01-22.06-SG criteria, 34 rows), Gry komputerowe (INF.03-01-25.06-SG, 41 rows, 12 of them confirmable) and Islandia (INF.03-01-26.06-SG, 37 rows, 17 of them confirmable), each read from the criteria copy whose SHA-256 is pinned in the record. Each row keeps its printed number and criteria-PDF page. The row text is the platform's short Polish paraphrase; the original document stays authoritative and is linked from the report. Every group maps to one of the paper's printed results (`handIn.results`); where a criteria document names a result differently from the paper's hand-in page (Systemy liczbowe prints "Wygląd" for result 2, Wędkowanie "Zawartość"), the record keeps the hand-in name. The empty printed row R.2.10 of Wędkowanie is left out. The API rejects a record whose hash, result, numbering or probes do not match.

After a practical attempt is handed in, in any mode, the report lists every row. An unfinished **Egzamin** never shows it. The record is part of the public catalogue payload, like the existing link to the criteria PDF; it is a published scoring document, not a hidden key, and the interface keeps it out of the open exam workstation. Fixed, data-only probes run on the saved files in the browser; nothing is uploaded or executed:

- `html` reads literal HTML outside PHP blocks (tags printed by PHP are invisible to it), using CSS selectors with optional attribute, text and count conditions. Text is compared ignoring case, diacritics and quotes, as the criteria allow;
- `css` reads the named stylesheet, ignores conditional rules (`@media` and similar), takes the last declaration for the accepted selectors and properties and requires every listed token;
- `source` searches a case-insensitive pattern in a text file, and `script` searches the page together with every `.js` file, because papers do not name the script file; `file` checks presence with the printed letter case and, optionally, the image format from the bytes; `radio-group` requires radio inputs sharing one name.

Probes can only confirm. A row marked `confirms` is shown as **Potwierdzone automatycznie** when all of its probes pass. Any other outcome, including a failed probe on such a row, leaves the decision to the learner (**Spełnione** / **Niespełnione**) with the probe evidence shown as hints, because another correct solution may exist. Rows that depend on layout, block placement, screenshots, image content or running PHP are never confirmed. Poziomy rzek can confirm 10 of 39 rows, Chat 5 of 40 and Firma IT 9 of 42. Firma IT spans three pages; where its criteria accept any one of them, the probes read `index.html`, so a row met only on another page stays with the learner, and R.1.7 is confirmed only when `animacja.gif` is a GIF. Salon kosmetyczny confirms 6 of 35 rows: its criteria make every R.2 row depend on tags closed as HTML5 allows, which the probes do not judge, so R.2 offers hints only. Motocykle confirms 7 of 35 rows; its links and lists are printed by PHP, which the probes cannot see, so those rows stay with the learner. Kursy komputerowe confirms 12 of 40 rows, Systemy liczbowe 11 of 40, Panele podłogowe 11 of 40 (its probes read `index.html` where one page suffices, and `koszty.html` for the calculator) and Wędkowanie 8 of 34. CSS colours are compared by value: a named colour, `#rgb` and `#rrggbb` spellings of the same colour are equal (`white`, `#FFF`, `#ffffff`; `DimGray` and `DimGrey`). For each paper, both independent study fixtures reach exactly those rows (for Firma IT all but R.1.7, as the fixtures hold no animation), every code hint passes on them (only screenshots and edited images, which the fixtures leave out, are reported missing), and each targeted mistake removes only its own row. Checking the fixtures this way found that a PDO solution closes the connection by assigning `null`, which the R.5.2 hint now recognises.

The summary separates confirmed rows, rows the learner marks as met or not met and open rows. The 75% practical threshold is the number of rows rounded up (30 of 39). The report shows an estimate only after every row is decided, and states that it combines platform checks with the learner's own review and is not a CKE result. Decisions are stored with the attempt's existing local review; completely decided groups also fill the earlier per-result review, so the study plan and **Przećwicz ten etap** keep working. Papers without a criteria record keep the per-result self-review.

## Readiness map

The **Mapa gotowości** on the Nauka page (`apps/web/src/readiness.ts`) summarises data already in the browser; it makes no request and stores nothing new. It appears once there is a handed-in **Egzamin** attempt of a paper with a criteria record or a submitted theory series.

- **Practical part:** only the latest handed-in simulation of each paper counts, so repeating a paper replaces its earlier result. A row counts as met when it is confirmed or marked **Spełnione**, and as assessed when it is confirmed or decided either way. Open rows are reported separately and never counted as met. The estimate is met rows out of assessed rows against the 75% threshold.
- **Areas:** each criteria group is assigned by its printed result to one of six areas (database operations, content and look, behaviour, CSS, script, graphics), the same mapping that links a result to its course stage.
- **Weakest area:** among areas below 75% with at least three assessed rows and at least one row marked **Niespełnione**, the lowest share of met rows wins; equal shares go to the area with more unmet rows. The map links to the report of the newest attempt with an unmet row in that area, where the stage practice starts.
- **Theory:** the 40 most recent answers across submitted theory series (the length of the written part) against the 50% threshold.

Row decisions are included in the progress backup as `examReviews`, keyed by attempt id. An import restores them under the attempt's stored id, including a copy saved under a new id after a conflict, and never replaces a review the browser already has. The map is an estimate from the learner's own review and the platform's confirm-only probes, not a CKE result.
