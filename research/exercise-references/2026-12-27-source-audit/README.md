# Seven-source exercise reference audit — 2026-12-27

This is a **source inventory**, not an approved animation backlog. It supplements, and does not overwrite, the earlier reference workbook and Git research. Original source labels, URLs, equipment/category context and aliases are retained. For Claude Code, exact motion matching is required; no close substitute is accepted.

## Coverage

| Source | Enumerated catalog entries | Coverage evidence | Media evidence |
|---|---:|---|---|
| XL Athlete | 3,237 | Entire public catalog JSON loaded by exercise library; 3,237 unique slugs | 3,223 records with YouTube ID (2,761 unique IDs); 14 without ID. 52 individual source pages returned HTTP 200; 38 sampled catalog video IDs matched; all 38 returned public oEmbed metadata. |
| PLAE | 1,275 | All 43 list pages reconciled to 1,275 sitemap exercise pages; no missing sitemap entries | 1,275 unique direct MP4 URLs, 1,146 not in earlier delivery. 128 sampled file headers HTTP 206 MP4 + ftyp; remaining individually unchecked in this pass. |
| SMAI | 17 | All 17 article sections, including strength-assisted box variants | 17 embedded video IDs newly recovered; all 17 public YouTube metadata requests HTTP 200. See separate oEmbed verification file. |
| Jump Rope Index | 778 | All 678 in-scope sitemap URLs accounted for; additional 13 prior references not in sitemap. 1,175 named evidence rows consolidated into 778 context-aware names. | 374 candidates with extracted media, 665 unique video endpoint strings; rejected explicitly mislabeled videos. All 665 IDs tested: 662 HTTP 200 metadata, 3 HTTP 404; 593 title-matched mappings across 299 named candidates, 184 title differences for review, 3 unavailable mappings. See oEmbed and title-match QA. |
| Coach Chris Tricktionary | 372 | All 11 category pages and 49 public caption posts retrieved; 393 named caption entries consolidated to 372; 23 generic drills/camera views excluded. | Carousel references, not individually verified media files. Site advertises 500+ skills; the additional advertised skills could not be individually enumerated in public source content. |
| Catalyst Athletics | 624 | All ten sections and all 624 individual pages returned HTTP 200 | 624 distinct matching embedded YouTube IDs, 346 source/video URLs missing from previous pass; 273 explicit alias rows recorded separately. |
| Gegns Gym | 1,228 | 52 category pages, all 13 public API pages, 1,228 dedicated records; 11 REST-only beyond linked category URLs | 19 media occurrences, 12 unique videos; 10 title-exact matches only, one ambiguous alias, eight mismatches. All 12 oEmbed metadata requests HTTP 200. Four genuine aliases recorded separately. Strongman section's 33 previously captured named articles remain separate; 250 unique manually linked article URLs from broader categories include non-exercise guides and must not count as exercise records. |

Total: 7,531 source-level catalog entries, plus 277 explicit alias records. Across the seven catalogs and alias rows, 7,151 distinct alphanumeric-normalized label strings, of which 5,827 did not exactly match the earlier rebuilt workbook or previous discovery files. This comparison is a name-string screen, not movement-level deduplication; context-specific duplicate labels may refer to different skills. No claim that these are 5,827 new exercises in the app.

## Handoff rules

- Use source/exercise names and categories as supplied. Match by exact mechanics, equipment, stance, direction, and implement; preserve genuine trainer/region terms as aliases. Do not merge distinct movements solely on name.
- The preferred references are accessible direct animated files and exact demonstrations. A source URL, embedded video ID, or public oEmbed metadata is **not proof of playback or one-to-one motion**. No video was visually verified in this audit.
- Gegns media: use **gegn_media_exact.csv** as the title-matched candidate set, and **gegn_media_match_grade.csv** to exclude mismatches and ambiguous items. Raw catalog media is provenance only and not an approved reference. Do not use source images that are just placeholders.
- Jump rope: use discipline/wheel context, retain explicitly distinct skills; metadata alignment warnings require review. Carousel posts must be treated as combined references with caption sequence location rather than direct single-skill files.
- Do not count rows lacking media as ready for animation. Discovery tickets remain open; three exact YouTube videos, three exact articles and how-to instructions are held until catalog reconciliation.
- Original workbook was not edited. Compare these files against the app's current inventory before using them to make new exercise records.
