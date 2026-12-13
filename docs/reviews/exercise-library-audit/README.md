# GYM-39 and GYM-40 exercise audit checkpoint

[Open the master workbook](../../research/exercise-master-audit.xlsx). [Open the earlier link audit](../../research/exercise-link-review.xlsx).

## December 12, 2026 workbook snapshot

The master workbook covers 2,871 catalog exercises. Use **Catalog** to look up an exercise ID, **Videos** and **Studies** for individual sources, and **Video categories** for training classifications. **Review rules** and **Review progress** explain the ratings and outstanding checks.

[Variant media CSV](../../research/variant-media.csv) contains the same 3,633 pending records as **Variant media**, with plain URLs. Join **Source ID** to **Variant review**. These IDs identify source variants, and a name overlap alone does not establish a catalog match. The 2,978 video and 2,134 GIF links lead to source listings. Some require sign-in or purchase. Blank YouTube ratings mean playback has yet to be verified.

## Progress

| Batch | Exercise IDs | Visual evidence |
| --- | ---: | --- |
| Top 50 | 50 | Four-angle samples for all 50 |
| Next 200 | 200 | Pilot samples for pec deck, cable fly and lever low row |
| Remaining cable and machine batch | 456 | Catalog and link screening |
| Remaining exercises | 2,165 | Catalog and link screening |

All 2,871 IDs reconcile across the app, source catalog and original workbook. The master workbook has 1,306 LiftManual candidates by normalized name or alias. Each match still needs the setup checked. The original link audit reconciles all 11,484 original slots and proposes 2,535 unique videos. The independent reviewer found 29 titles that indicate a possible equipment conflict, including Smith machine footage for a barbell JM press and kettlebell footage for a single-leg dumbbell Romanian deadlift.

All 53 reviewed models match the asset hashes in the app manifest. The images show sampled positions, including the start, intermediate phases and the seam for the pilots. The separate reviewer confirmed the intended movement in those three pilots. Smooth playback and muscle highlights in the app remain open.

[Top 50 visual samples 1 to 8](media/top50-preview-01.jpg), [9 to 16](media/top50-preview-09.jpg), [17 to 24](media/top50-preview-17.jpg), [25 to 32](media/top50-preview-25.jpg), [33 to 40](media/top50-preview-33.jpg), [41 to 48](media/top50-preview-41.jpg), [49 to 50](media/top50-preview-49.jpg). The [asset index](asset-evidence-index.json) records hashes and sampling for all 53 assets. This PR includes the grouped top-50 images and the four individual sheets linked below.

## Duplicate animation and loop checks

The first animation clip from each of the 2,871 exports was parsed. No GLBs matched byte for byte. There are 16 pairs with identical complete motion tracks and 52 pairs with identical skeleton tracks, including those 16. Some pairs intentionally use different equipment or settings. The [motion comparison](duplicate-animations.json) lists the pairs and method. The [loop scan](loop-seam-candidates.json) lists 47 source clips with a first-to-last skeleton key difference above the screening threshold. Walking and carry exercises may reset on purpose, so verify the rendered loop before reporting a defect.

## Corrections

| Exercise | Current asset and finding | Reference |
| --- | --- | --- |
| Cable Low Fly | [Four views](media/cable-low-fly.jpg). Low pulleys and a low-to-high sweep are visible. The grip appears open near the top. Check thumb and handle contact. The original high-to-low video has the wrong direction. | [LiftManual](https://liftmanual.com/cable-low-fly/), [replacement demonstration](https://www.youtube.com/watch?v=eQ_NBB6OBH4) |
| Lever Pec Deck Fly | [Four views](media/lever-pec-deck-fly.jpg). The model sits against the seat and closes the pads forward. One existing video shows a reverse fly. | [LiftManual](https://liftmanual.com/lever-pec-deck-fly/), [ACE chest exercise report](https://www.acefitness.org/certifiednewsarticle/2884/ace-sponsored-research-top-3-most-effective-chest-exercises/) |
| Lever Stack Seated Low Row | [Four views](media/lever-stack-seated-low-row.jpg). Check chest-pad contact and apparent overlap between the near lever and the upper arm around 1.83 s. The machine blocks the front view. | [UMW selectorized low-row demonstration](https://www.youtube.com/watch?v=SuYDT-lRi4M), [row equipment comparison](https://pubmed.ncbi.nlm.nih.gov/26134664/) |
| Russian Twist | [Four views](media/russian-twist.jpg). The head tilts as the torso turns. Inspect hand spacing and neck position through the turns. | Review the torso and head together from the front and side. |
| Lever Chest Press | The catalog uses a weight stack with independent arms. The exact-title LiftManual reference describes weight plates. | [LiftManual](https://liftmanual.com/lever-chest-press/), [manufacturer's selectorized model](https://www.lifefitness.com/en-eu/catalog/strength-training/selectorized/hammer-strength-mts-iso-lateral-chest-press) |

The two dumbbell lunge IDs in #989 share identical source poses, props and keyframes. Their metadata lists a single dumbbell on one and a pair on the other. The two Frog Crunch entries share a display name but describe different motions. The catalog keeps both IDs in each pair while the wording and movements are reviewed.

## Article checks

| Exercise | Source and what it verifies |
| --- | --- |
| Cable Low Seated Row | Peter Ronai, 2019. ACSM technique article covering seated cable-row setup. [Article](https://digitalcommons.sacredheart.edu/pthms_exscifac/36/). Cronin, Jones and Hagstrom, 2007. Study of force and power in the seated cable row. [PubMed](https://pubmed.ncbi.nlm.nih.gov/18076253/) |
| Lat Pulldown | Peter Ronai, 2019. ACSM technique article on a front wide-grip pulldown. [Article](https://digitalcommons.sacredheart.edu/pthms_exscifac/32/). Lusk, Garcia and Kay, 2010. Compares grip width and forearm orientation. [PubMed](https://pubmed.ncbi.nlm.nih.gov/20543740/) |
| Standing Cable Face Pull | NSCA technique guide on the standing rope version. [Guide](https://www.nsca.com/education/articles/kinetic-select/face-pull-machine/). Zhu, Chen and Feng, 2025 issue, published online in 2026. Measures standing face-pull movement and models deltoid force. Attachment still needs checking. [PubMed](https://pubmed.ncbi.nlm.nih.gov/41964926/) |
| Cable Pushdown | Hussain et al., 2020. Measures fatigue by load and speed using a straight bar. [Open article](https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2020.00112/full). NSCA manual, page 56, illustrates the overhand straight-bar version. [Manual](https://www.nsca.com/contentassets/116c55d64e1343d2b264e05aaf158a91/basics_of_strength_and_conditioning_manual.pdf#page=56) |
| Lever Seated Leg Curl | Maeo et al., 2021. ACSM journal paper compares seated and prone machine leg curls. [Open article](https://pmc.ncbi.nlm.nih.gov/articles/PMC7969179/) |
| Lever Seated Hip Abduction | De Almeida Paz et al., 2022. Compares machine hip abduction with other glute exercises. [PubMed](https://pubmed.ncbi.nlm.nih.gov/35500965/). Brandt et al., 2013. Compares machine and band resistance. [Open article](https://pmc.ncbi.nlm.nih.gov/articles/PMC3867074/) |

Resume with #990. Log full-cycle visual results per ID, confirm video timestamps and embedded playback, and finish independent review. Track Cable Low Fly in #991 and the lever low row in #992. Candidate and title checks do not qualify a row for green status.

See #993 for the side-lying rotation and Frog Crunch naming review.
