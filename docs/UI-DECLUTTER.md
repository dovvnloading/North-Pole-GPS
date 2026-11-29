# Desktop UI declutter

## Problem

The previous interface put decorative language on almost every surface: a masthead slogan, brand subtitle, chapter labels, promotional headlines, introductory paragraphs, art captions, postmarks, postcards, duplicate invitations, and a second footer message. The activities were surrounded by explanations of how they were supposed to feel.

The user’s central objection was this accumulated text and decoration. Desktop is the target. This pass removes the presentation layer instead of adding more guidance, activity cards, badges, or onboarding.

## Critique and resolution

| Severity | Previous problem | Resolution |
| --- | --- | --- |
| Critical | The tracker repeated its promise in a hero, departure ticket, atlas heading, Santa letter, discovery cards, and footer. Each block competed with the map. | One world canvas, compact location status, one search control, one map toolbar. Deleted the hero, letter, ticket, discovery section, and footer. |
| Critical | Nearly every surface carried decorative copy: chapter numbers, uppercase eyebrows, captions, signatures, postal labels, and repeated references to wonder and magic. | Removed those elements from the rendered UI. Functional labels use plain language. Background texture and paper ephemera are gone from the shared shell. |
| High | Village selection required a map pin, duplicate navigation list, large second illustration, long description, fact, and another call to action. | The map and a compact selected-place panel remain. Five named controls replace numbered markers. One sentence and one action per place; optional content opens on demand. |
| High | Passport opened with a journal cover and multiple introductions before presenting the collection. Cards repeated geography and postal metadata. | A compact Stamps gallery, search, region selection, collection filter, and city cards. Stories are collapsed inside the city dialog. |
| High | Gift Sort had two introductions, a decorative ribbon, a score sidebar, a how-to list, and a cocoa panel. | One title, one three-word instruction, the parcel, three symbol bags, and compact progress/score. Feedback appears when it has something useful to say. |
| High | Before Christmas, collecting ended at a disabled stamp button. | An unvisited destination offers Practice visit, then Collect stamp in the same dialog. Current and practice collections stay separate. |
| High | Incorrect Gift Sort choices discarded the parcel immediately. | The parcel stays until matched. A short symbol hint supports retry. A delivery state prevents rapid clicks from accidentally submitting the next gift. |
| Medium | Search, settings, modal headers, and map fallback text repeated decorative language. | Short task names and concise controls. Privacy, credits, and simulation details remain available in About. |

## Design decisions

- A single navigation bar: Santa, Village, Gift Sort, Stamps.
- Consistent sans-serif typography; no editorial italic headlines or tiny uppercase functional copy.
- Quiet warm surfaces, dark pine text, and a restrained red action color.
- Existing geographic rendering and village illustration carry the visual experience.
- One control for each action; supporting explanations are not permanently displayed.
- Preserve keyboard controls, dialog focus, reduced motion, sound-off default, the fallback map, local storage behavior, and fictional/practice labeling.
- Removed the superseded 2,685-line experience stylesheet and 1,625-line paper-world stylesheet instead of continuing to layer overrides over them. The new feature styles are scoped.

## Default-view text audit

A scratch-only React server-rendering check compared the baseline at `6d227d8` with this change. It rendered each full initial view with the shared desktop header, and counted displayed text rather than HTML attributes. Closed dialogs/disclosures, visually hidden accessibility content, hidden desktop/mobile alternatives, scripts/styles, and unselected dropdown options were excluded. Decorative text was counted even when marked `aria-hidden` because sighted users still see it.

| Initial view | Before | After | Reduction |
| --- | ---: | ---: | ---: |
| Santa tracker | 328 words | 32 words | 90.2% |
| Village | 206 words | 23 words | 88.8% |
| Stamps | 277 words | 32 words | 88.4% |
| Gift Sort | 253 words | 27 words | 89.3% |

This is a full-view authored-text comparison, **not a screenshot or viewport measurement**. React effects do not run during server rendering; the old tracker remains at its initial map placeholder. The comparison demonstrates removal of content, not final layout correctness or a measured change in user anxiety.

## Functional follow-through

- External city searches release Santa-follow mode so the camera can show the selected city.
- A practice flight launched from the village clears an unrelated city selection and follows Santa.
- Closing the All stops dialog restores focus to the visible map-options control.
- Escape closes map options before it exits full-screen mode.
- Shared links retain the current experience.
- First-try Gift Sort matches earn 100 points; corrected matches earn 50. Every parcel remains available, and all twelve can be packed.

## Verification

- Inspected the previous live app in the browser, including its desktop first screen and navigation. The scope was then explicitly narrowed to desktop and removal of textual/decorative clutter.
- TypeScript check: passed.
- Full automated suite: 54 tests passed, including 8 new game-behavior regressions.
- Production build for `/North-Pole-GPS/`: passed.
- Asset budget including license notices: 2,780,427 bytes against a 5,000,000-byte limit.
- Git diff whitespace check: passed.
- Independent source review found camera-follow and focus regressions; both were corrected.

### Browser verification limit

The managed preview command and status check both returned `preview relay unavailable`. No replacement preview infrastructure was introduced. The changed desktop layout has **not** been rendered or interaction-tested in a browser in this environment. Build and source checks are not a substitute for that verification. Before production release, inspect the tracker, all four activity views, city selection, practice controls, stamps, Gift Sort, and dialogs at the intended desktop size.
