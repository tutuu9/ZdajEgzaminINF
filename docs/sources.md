# Examination sources and rights register

All newly offered practical assignments and theory questions refer to published CKE materials. This repository stores metadata, reviewed page references and separate platform commentary. It does not bundle third-party examination PDF/ZIP/7z files or claim comprehensive coverage of every session. The original-PDF viewer fetches reviewed sources on demand without rewriting the document or retaining a permanent server copy.

## Primary entry points

- [CKE portal](https://egzaminy.gov.pl/cke)
- [CKE BIP: Formula 2019 informators](https://bip.cke.gov.pl/artykul/212/1660/egzamin-zawodowy-formula-2019)
- [ZPE: vocational examination overview](https://zpe.gov.pl/a/egzamin-zawodowy/DOg0XjgOj)
- [CKE written examples and publication policy](https://cke.gov.pl/egzamin-zawodowy/egzamin-zawodowy-formula-2019/przykladowe-zadania/pisemny/)

CKE's written-examination page states that examination papers, the question bank and the selection algorithm are not published. Published examples are not the entire live question bank. Earlier authored questions remain archived for compatibility; they are excluded from new learner attempts.

## Practical source records

| Record                                                                                                                         | Evidence checked on 2026-11-02                                                                                          | Remaining gap                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Wędkowanie, official INF.03 example](https://cke.gov.pl/images/_EGZAMIN_ZAWODOWY/Formula_2019/Przykladowe_zadania/inf_03.pdf) | CKE PDF; task-body text matches INF.03-01-22.06-SG. Its external input ZIP entries, SQL and criteria PDF were checked.  | No CKE/OKE-hosted input ZIP confirmed. Example year/session remain unknown. The related criteria have an empty R.2.10 row. No automatic adapter.  |
| [INF.03-01-25.01-SG, Kursy komputerowe](https://www.kursinf.pl/arkusze/inf03/arkusz/3)                                         | Original paper copy; cover identifier/date, input archive entries, SQL structure and matching criteria PDF checked.     | No CKE/OKE-hosted copy confirmed. Source review does not verify a complete running solution. Redistribution rights unknown; no automatic adapter. |
| [INF.03-08-25.06-SG, Baza Smoków](https://www.kursinf.pl/arkusze/inf03/arkusz/95)                                              | Original paper copy; cover identifier/date, input archive entries, SQL relationships and matching criteria PDF checked. | No CKE/OKE-hosted copy confirmed. Source review does not verify a complete running solution. Redistribution rights unknown; no automatic adapter. |

The reviewed archive PDF targets are recorded in `packages/content/src/catalog.ts` and the API's fixed allowlist. They were opened and checked against the catalogue links; no answer-key PDF is substituted for the task sheet. Catalogue revision 3 adds verified input archives and criteria links with recorded hashes, while preserving previous publications. Revision 4 adds each paper's hand-in list (`handIn`): the result files and the assessed results printed on the paper's final page, with that page number. These were read on 2026-11-17 from the catalogued sheet copies; five match the recorded SHA-256, and Wędkowanie (CKE), Kursy komputerowe and Baza Smoków have no recorded sheet hash. Names keep the printed spelling and letter case; INF.03-01-24.01-SG prints names without extensions. The exam report uses this list to compare the learner's project and offers a self-review of the assessed results, never a score. Revision 5 adds each paper's image requirements (`graphics`), read on 2026-11-18 from the same sheets: the printed file name and page, accepted formats, exact sizes, transparency and animation frames and delays. When a paper asks to scale "with proportions kept" to one side, the record keeps the archive original's size (measured from the verified input archives, including `ryba1.jpg` 600 × 480 and `smok1.JPG` 3872 × 2592), so the other side can be checked within the ±5 px the criteria allow. Only measurable properties are recorded; text, colour and crop remain a visual comparison with the paper. Revision 6 adds the marking criteria by row (`criteria`) for Poziomy rzek, Chat, Firma IT, Salon kosmetyczny and Motocykle, read on 2026-12-09 from the criteria copies with SHA-256 `004833b11a11af23bb2ea63c6bdd3af8cd5e4e7d8fbde844042bb8604221d35e`, `268344cbccec3c92a3dec6134951998c8a5fb58bb5218aee40d55b72228162b6`, `f517b0bf6e221ed479733d72144a19484c7341ffa0f14acbdc9fcc604662325d` `c2d6c715383a3e355a0f11f23e9888df54f91d1b93ddaea1c4c33f15ee3e386b` and `5dcd9cdb448f72ff1c68d3ff00d629c35b13e97c73cb5d642cc667ac1479d546` (third-party watermarks; only the Motocykle copy has a text layer); all five downloads matched the recorded hashes. The same day it adds Kursy komputerowe, Systemy liczbowe, Panele podłogowe and Wędkowanie (the matching INF.03-01-22.06-SG criteria), read from technikinformatyk.pl copies with SHA-256 `b887346c4009e07a7c8f6545bc792c49d308b9e36a885b8b04735a5d680d3a13`, `7cd4d89f6cfdfc4d1111f9ec3b7b9c330a407787e011cd18023669ea62fae273`, `0630886c6e54d54fc46756a9388fe86cfad160e8699ffdc9daed4787cc5b02d5` and `66085ba02695219925f8e0c14f7afef005df0c54b3ee3cf29b5d728a191bb6d5`, added as separate catalogue attachments. On 2026-12-10 it adds Gry komputerowe (INF.03-01-25.06-SG), a new catalogue paper whose sheet, input archive and criteria were read from arkusze.pl copies (criteria SHA-256 `8edf988c86e910bd8e6ac7fe0f04f939f77b04a7456ceb2bd1ba424f2aaabcd0`, with a text layer and an arkusze.pl footer); see [the course page](course-gry.md). The same day it adds Islandia (INF.03-01-26.06-SG) from arkusze.pl copies in the same way (criteria SHA-256 `a485a7d0e4003d509fbdbf87d159a1705a3a7be3fe20ad865959065852646942`); see [its course page](course-islandia.md). Their hashes differ from the zawodowe.edu.pl copies already recorded for these papers, which could not be downloaded for comparison (see below); the identifiers, row numbering and result names were checked against the papers, and the copies carry the publisher's watermark. Each record keeps row numbers, pages and the platform's own short paraphrase of each row and group note, with browser-local probes described in [checking](checking.md#marking-criteria-in-the-exam-report). The criteria text is not republished; the original copy stays linked. Other papers keep the per-result self-review until their criteria are read the same way. On 2026-12-09 the zawodowe.edu.pl criteria links answered an automated download with a browser challenge page instead of the PDF; this was not bypassed. Baza Smoków (INF.03-08-25.06-SG), Moje zadania (INF.03-02-25.06-SG) and the four 2026 papers have no other reviewed criteria copy, so they need a manual download and hash check first. A record's availability of external scoring criteria does not imply a working automatic adapter. See [solution sources](solution-sources.md) for the exact review boundaries and separately identified worked examples; full solution links are kept out of the public catalogue payload.

KURSINF and zawodowe.edu.pl are additional archives, not CKE/OKE. A licence on a solved example must not be assumed to cover the original examination paper, scoring criteria or images. All eight practical records retain an unknown redistribution-rights status. Official hosting and permission to redistribute are separate facts.

The five 2024 additions—Firma IT, Salon kosmetyczny, Motocykle, Chat and Poziomy rzek—are documented in the [expanded source register](courses-2024.md), with separate machine-readable inventories and hashes. Matching papers, input archives and criteria were reviewed; no archive is considered verified solely from its filename. Some criteria copies contain third-party watermarks. Their hashes identify the reviewed copy and do not imply CKE byte identity or permission to republish. The 2025 courses Moje zadania (INF.03-02-25.06-SG), Systemy liczbowe (INF.03-06-25.01-SG) and Panele podłogowe (INF.03-02-25.01-SG), with Gry komputerowe (INF.03-01-25.06-SG) added on 2026-12-10, are documented the same way in the [2025 register](courses-2025.md). The 2026 courses Atlas drzew (INF.03-11-26.06-SG), Salon rowerowy (INF.03-12-26.06-SG), Kółko i krzyżyk (INF.03-07-26.06-SG) and Karta produktu (INF.03-03-26.06-SG), with Islandia (INF.03-01-26.06-SG) added on 2026-12-10, are documented in the [2026 register](courses-2026.md).

## Published theory examples

The initial source is the [CKE informator for technik programista, updated 25 August 2022](https://bip.cke.gov.pl/attachments/download/8580), linked from the official BIP register. It contains both INF.03 and INF.04; this application uses only the INF.03 written examples on PDF pages 6–17. Do not mislabel it as the separate technik informatyk informator.

- Source identifier: `cke-inf03-informator-2022`.
- Original document: 42 PDF pages.
- Reviewed SHA-256: `4db0fbf07b802fa4d5121baa701f15045f6b6c2e74a17be5fc3c9f2831873cc5`.
- Published examples reviewed: 1–26. All are included.
- Example 12 refers to a 29-second Joomla video embedded in the PDF, which this viewer cannot play. The platform shows its own description of the video below the excerpt, labelled as editorial. The description states what is filled in and what stays empty; it does not name the answer.
- All included question numbers, printed answer keys, diagrams and crop boundaries were checked. The UI renders the original excerpt rather than transcribing a replacement question. Explanations are separately labelled platform commentary.

The informator prints an answer key alongside its questions. The reader renders each excerpt and offers the original PDF for download. These questions are available in learning and practice.

Known source ambiguity: example 10 on page 9 prints a space between `p` and the attribute selector while the official key indicates option C. In CSS, that space changes the selector to match descendants. The intended same-element selector has no space. Keep both the original document and official key unchanged; the feedback explicitly describes the ambiguity. This is an editorial explanation by the platform, not an official CKE erratum.

### CKE informator for technik informatyk from 2022

The [original CKE informator, updated 25 August 2022](https://bip.cke.gov.pl/attachments/download/8553) includes the INF.03 written examples on PDF pages 24–35. The platform displays the reviewed excerpt and links to the original. Redistribution rights were not established.

- Source identifier `cke-inf03-informatyk-2022`.
- Reviewed SHA-256 `dd541354cf2d2cd2fcec5b6d5868975786e3e2424a0301caa698fe5aba570bfd`.
- Compared all 26 INF.03 examples against the technik programista informator. Only example 23 on PDF page 34 differs. The other 25 are omitted as duplicates.
- The printed key for example 23 says D (access point). The platform credits B (router) and discloses the difference in feedback. [RFC 1812 section 2.2.3](https://www.rfc-editor.org/rfc/rfc1812.html#section-2.2.3)

### CKE sample written paper from 2024

CKE links the [original PDF](https://cke.gov.pl/images/_EGZAMIN_ZAWODOWY/Formula_2019/Przykladowe_zadania/Pisemny/inf_03_pisemny.pdf) from its [written examples page](https://cke.gov.pl/egzamin-zawodowy/egzamin-zawodowy-formula-2019/przykladowe-zadania/pisemny/). The cover identifies INF.03, Formuła 2019, and carries a 2024 copyright notice. The document contains 40 tasks on pages 2–13. Redistribution rights were not established. The application retrieves the original PDF and displays the reviewed excerpts.

- Source identifier `cke-inf03-written-2024`.
- Reviewed SHA-256 `596d946e546d05b8a964baa84dcbd2050c314817e0b6822bd742b24f6b6c0e06`.
- Reviewed all 40 tasks and checked for duplicates against the informator. All 40 are included. Task 6 names a `.jpg` in the stem and `.png` in all options; the options differ only in the image size, so the answer does not depend on it and the feedback discloses the difference.
- The PDF contains no answer key. The platform independently checks the answers and writes feedback. For example, the MySQL documentation confirms the `CHANGED` option, Joomla's brand manual identifies its mark, and the Polish Labour Code and PIP guidance support the workplace questions. [MySQL](https://dev.mysql.com/doc/refman/8.4/en/check-table.html) · [Joomla](https://docs.joomla.org/Joomla%3ABrand_Identity_Elements/Intro/en) · [Labour Code](https://eli.gov.pl/api/acts/DU/2023/1465/text.html) · [PIP](https://www.pip.gov.pl/dla-pracodawcow/porady-prawne/szkolenia-w-dziedzinie-bezpieczenstwa-i-higieny-pracy)
- Tasks 2, 3, 4, 5, 7, 8, 11 and 32 are published as version 2. Version 1 named the topics `html` and `css`, which the site does not have, so the HTML i CSS filter never offered them. Only the topic changed.
- The explanations describe the CSS layout context for task 7 and the spelling of `console` in task 38. The original excerpts keep the printed text.

### Completeness of the written pool

Checked on 2026-12-23. The three documents above contain every INF.03 written task that CKE has published: 26 examples in the technik programista informator, one different example in the technik informatyk informator and 40 tasks in the 2024 sample paper, 67 in total. All are on the site.

- CKE does not publish the papers of past written sessions or its question bank. It refers to art. 44zzzd ust. 3a and 3b of the ustawa o systemie oświaty.
- The 2019 editions of both informators, compared by text, contain the same INF.03 examples and add nothing.
- Archives and quiz sites that offer more INF.03 written questions do not link them to a published CKE document, so they are not used. Papers for the earlier qualifications E.14 and EE.09 belong to different qualifications.

## Electronic written part (exam-system view)

The theory exam-system view and the practical workstation describe the examination process, not examination content. Their behaviour comes from these documents:

- [CKE informator o egzaminie zawodowym, część ogólna, formuła 2019 (update of 7 December 2023)](https://oke.waw.pl/wp-content/uploads/OKE_WARSZAWA/EE/EE_Zawodowy/Informatory/Informatory_Czesc-ogolna__Formula-2019.pdf), prepared by CKE with the OKEs; copy hosted by OKE Warszawa, 28 pages, reviewed on 2026-11-26, SHA-256 `6985d5e0e40a246097c80843410380ba3291e33f39a2be56a82fff936895466e`. Pages 13–17: 60 minutes, 40 closed tasks with four options and one correct answer; the countdown starts with the Start button; tasks may be answered in any order; unanswered tasks are marked red; the right side shows the numbers of given and missing answers and the remaining time; any answer can be changed; "Zakończ egzamin" ends the exam once 40 answers are given; the candidate then sees the preliminary number of correct answers. Page 17 and the pass rule state the 50% threshold.
- The practical workstation (10-minute reading time outside the 150 minutes, the results folder named with the candidate's number, the archive, the disc) follows the stages already sourced in `apps/web/src/exam-day-content.ts` and the FAQ.

The view draws 40 tasks from the 67 public questions for 60 minutes. It uses the API's `trening` mode and shows a practice result. Untimed learning and training can use the whole pool.

## Catalogue and review workflow

1. Start from an official source; use an additional archive to fill gaps with explicit attribution.
2. Read the identifier from the document. Do not derive a year from a changing catalogue heading.
3. Keep source availability, attachment completeness, criteria, rights and automatic support as separate statuses.
4. Compare identifiers, source URLs and known file hashes to avoid duplicates.
5. Preview imported metadata and resolve duplicates before confirmation. An administrator-entered URL does not automatically enter the PDF proxy allowlist.
6. Review page coordinates, answer keys and external-media requirements before publishing a theory revision. Pin the reviewed PDF hash when coordinates depend on its exact bytes.
7. Prepare and test a dedicated grading adapter before claiming automatic support for a practical paper.

Source verification is manual. Metadata validation does not establish legal permission or prove that a remote link is still available. Rechecking a link requires an actual visit and an updated timestamp. Existing attempts keep their immutable content revision.

## Licensing boundaries

Project code, original explanatory commentary and synthetic checker fixtures use the repository MIT licence. CKE documents and external attachments retain their own rights and provenance. Public download availability does not establish redistribution permission; unverified status remains unknown.

Legacy authored assignments remain private fixtures and compatibility content, not new learner assignments. Do not include real PESEL identifiers, learner submissions, leaked papers or unpublished questions. Font and dependency notices are listed separately in [third-party notices](third-party-notices.md).
