# Storyboard and sheet consistency audit: resolutions

Source: "Hortara storyboard and build sheet audit" (Claude Doc, 2026-12-01, https://claude.ai/artifact/RVjLrAcvFHWer8Kr8WgGUQ).
72 findings across the Release 1 storyboard and the construction sheets: **68 fix now** (before code), **4 defer** past alpha (2.10, 4.21, 5.19, 5.20).

**Status (2026-12-01):** Jason answered the three open calls (4.15, 5.2, 5.10; see A1 to A3 in `docs/decisions.md`). No fixes have been applied to the storyboard or sheets yet. The remaining resolutions are the recommended fix; Jason can still redline any of them before the fix passes (roadmap M3, M4, M6, M7).

## Three choices that settle most of the list

- **Flow:** the 7-step new-user path (Flow 01: Address, Sun, Beds, Plants, Layout, Build preview, Save) is the source of truth for step names, numbers and the step bar.
- **Numbers:** construction sheets win over Build screens. One sample garden on every frame: the A-101 garden (30'×24', 8 Better beds, Excellent fence, gate on the main path).
- **Sun:** one headline figure, average direct sun per day over the growing season (last to first frost), one decimal (11.4 hrs for the sample). Fit thresholds: 6+ hrs fruiting crops, 3 to 4 hrs leafy greens.

## 1. Steps and flow names (all fix now)

| # | Resolution |
|---|---|
| 1.1 | Home keeps the four picture cards (Site, Grow, Layout, Build); drop "Four steps" from the headline. |
| 1.2 | Returning road uses the 7-step list; Goals sits inside Plants; Grow opens from the menu after Save. Both roads read "7 steps". |
| 1.3 | Header pattern on every step screen: "STEP 2 OF 7 · SUN" + sub-label. Site 07 report and 08 profile get no number. |
| 1.4 | Goals and Plants = "STEP 4 OF 7 · PLANTS"; Layout = "STEP 5 OF 7 · LAYOUT". Catalog, Calendar, Seed timeline, What's wrong? drop numbers. |
| 1.5 | Step 6 = Build Options, Bed plans, Cost. Finish, soil, drip, fence, export and plan viewer are optional tabs; headers use tab names. |
| 1.6 | Step bar on every frame of the 7-step road; hide "Start a site study" once a study is under way. |
| 1.7 | Returning step 6 is "Season" everywhere. |
| 1.8 | Returning headers use "STEP 2 OF 7 · YOUR BEDS" on desktop and phone. |
| 1.9 | Returning bed chip "Metal" becomes "Stock tank", pointing at B-104. |
| 1.10 | One sheet index (construction-set numbers G-001, A-101, B-101..106, B-201, F-100..104, F-201, F-501, D-101, E-101, H-101) on every screen and export list; count from what the plan contains. |
| 1.11 | Shapes 01 says "from the sun step", no number. |
| 1.12 | Menu label "My gardens" everywhere. |

## 2. Sun hours, seasons, frost dates

| # | Resolution | When |
|---|---|---|
| 2.1 | 11.4 hrs "Sun per day, growing season" everywhere; 14.4 and 9.9 only on Site 06 when Summer or Spring is picked. | Fix now |
| 2.2 | One label, "growing season"; Site 06 opens on it with Spring, Summer, Fall toggles. | Fix now |
| 2.3 | Recheck the summer sample value; legend and catalog bars 0 to 15 hrs; drop or fix the "mid-morning" line. | Fix now |
| 2.4 | Best-spot card gives the reason when a sunnier spot ranks lower. | Fix now |
| 2.5 | Plants page shows each bed's own hours and checks crops against the bed they land in. | Fix now |
| 2.6 | Low-sun trigger = "no spot big enough for a bed gets 6 hours"; small sunny patches labelled for tanks or pots. | Fix now |
| 2.7 | Average last frost Apr 20 everywhere (nearest NOAA station); This week says "20 days past average last frost". | Fix now |
| 2.8 | Warm crops go out about 3 weeks after average last frost (May 10 for sample) and soil above 60°F (CAES), shown the same way everywhere. | Fix now |
| 2.9 | Season length computed from the two dates (178 days for the sample). | Fix now |
| 2.10 | Label the returning road as a different sample yard. | Defer |

## 3. Crop light thresholds (all fix now)

| # | Resolution |
|---|---|
| 3.1 | Fit threshold 6+ hrs for all fruiting crops, stored once per crop and read by every badge, bar, tag and filter. A "more sun, bigger harvest" hint only once a source gives a number. |
| 3.2 | Leafy greens labelled "3–4 hrs" and pass the fit test at 3.0 hrs. |
| 3.3 | Flow 03 names the shade-tolerant herbs: parsley, mint, chives. Basil stays 6+. |
| 3.4 | Strawberry 6+ like other fruiting crops; sweet alyssum 6+ with a source line or marked practical. |
| 3.5 | Catalog filter, badge and fit test agree (follows 3.2); header count from data (5.14). |
| 3.6 | Cite UConn Vegetable Garden Basics for 6+ everywhere, Iowa State second; Iowa State for 3–4 until a CT source turns up (open Low sun question 3). |

## 4. Dimensions, soil, fence, posts, gate

| # | Resolution | When |
|---|---|---|
| 4.1 | One sample garden everywhere (A-101); Site screens show the 48'×32' lawn with that garden drawn inside. | Fix now |
| 4.2 | Bed heights from 2×10 courses: Good 9 1/4", Better 18 1/2", Best 18 1/2" + 2×6 seat cap. Redraw Build 02 exploded views, fix Photos 01 captions. | Fix now |
| 4.3 | Build 02 cut lists copied from sheet materials tables; G-001 says "6 mil liner on the soil side". Hardware-cloth bed floor only if added to sheets first. | Fix now |
| 4.4 | Best seat cap: 2 × 10' long caps + 1 × 8' for ends (D8). | Fix now |
| 4.5 | Soil mix and fill line per D4 to D6: wood 2/3 topsoil + 1/3 compost to 1"; tanks 50/50 to 3" (B-104 keynote 8 and Build 02d change to 3"). | Fix now |
| 4.6 | One soil rule: inside area × (height − rim gap), order +10% rounded up to the half yard per part. Site 04 uses the chosen tier height, not 12". | Fix now |
| 4.7 | Sample soil from inside area: 12.6 cu yd in place; order 9.5 topsoil + 5.0 compost = 14.5. Update B-201, Build 02d, bid 3a/3b together. | Fix now |
| 4.8 | "104 lin ft of fence plus one 4'-0" gate (108 ft perimeter)" in scope, base bid and alternates. | Fix now |
| 4.9 | Excellent sample: 20 posts, 4×4 cedar (from F-100). | Fix now |
| 4.10 | Canvas F-104 and F-501 get the pergola version: 4×4 cedar, 14' stock, 9'-0" above grade. One generator copy, Hortara name. | Fix now |
| 4.11 | Build 03 and 03c redrawn to the F-104/F-501 footing and 4×4 posts; Build 03b to 14' posts, 9'-0" up. | Fix now |
| 4.12 | Sample frost: Meriden 32", concrete to the 36" minimum; F-100, F-201 and bid concrete counts follow. **Needs Jason's OK** (PR #7 sample still says 42" assumed). | Fix now |
| 4.13 | One concrete formula (D1), always naming bag size: 12" hole at 36" deep = 6 bags of 50 lb per post (about 120 for the sample), bell not counted. | Fix now |
| 4.14 | Regenerate Build 03 cut-aways and materials from F-101..F-104 and F-201. | Fix now |
| 4.15 | **Decided 12/1 (A1):** gate posts in concrete at every level; general footing rule (3× post hole = 12", below frost, 6" gravel, belled). Best line posts stay 24" (D3); F-103 note says the frost rule covers corner and gate posts. Add the bell to F-100, F-104 detail 6, F-501, Build 03b. | Fix now |
| 4.16 | Excellent bay 6'-0" O.C. max. | Fix now |
| 4.17 | Main path at gate = gate clear + 6" (4'-6" for a 4' gate); paths between beds user's pick, 2'-0" minimum; sample uses 3'-0". Fix G-001 site plan. | Fix now |
| 4.18 | Notes read "Gate starts on the south side; move it to suit your yard." (D10) | Fix now |
| 4.19 | Bed choice = Wood bed (Good, Better, Best) / Stock tank / In the ground. Drop Steel kit; pine only if a sheet supports it. | Fix now |
| 4.20 | Re-render plan viewer frames (Build 06 to 08) from the A-101 sample and its sheets. | Fix now |
| 4.21 | B-104 keynote 8 matches the 21" schedule (3" rim gap, D6). | Defer |

## 5. Placeholders, draft notes, rough edges

| # | Resolution | When |
|---|---|---|
| 5.1 | Rev block filled by the app: "Rev 0 · Issued [export date]"; remove "Jason's notes 11/29" everywhere. | Fix now |
| 5.2 | **Decided 12/1 (A2):** corner beam layout approved, beam and joist details after handoff; 24" hardware cloth continuous around the whole perimeter incl. every bay and the gate. Open-questions block comes off F-100; F-104, F-201 and bid add the cloth. | Fix now |
| 5.3 | Remove B-201 "Compared with the generic list" note. | Fix now |
| 5.4 | "[OWNER'S ADDRESS]" is a field filled from the saved garden at export; canvas shows one made-up CT address. | Fix now |
| 5.5 | Project name = the garden name the user saves (default "Back yard kitchen garden"). | Fix now |
| 5.6 | Site 07, 08, Bees 03 brackets become data fields; B-106 needs real pot prices or the column hidden before alpha. | Fix now |
| 5.7 | One made-up street in a real CT town on every frame and in the video. | Fix now |
| 5.8 | Storyboard notes move out of frames into canvas stickies. Launch banners can stay. | Fix now (Launch defer) |
| 5.9 | One brand setting (now "Hortara") used by every frame, sheet and file; "Planning set" stays. | Fix now |
| 5.10 | **Decided 12/1 (A3):** "Not engineered" general note on every sheet, with the footing rule. | Fix now |
| 5.11 | "Fence height and apron follow UGA Extension C1027-9." | Fix now |
| 5.12 | Check which Clemson HGIC page holds the drip guidance; one number everywhere. | Fix now |
| 5.13 | Home: "Free to use, and free to save. You pay only for the build drawings." (or Jason's wording). | Fix now |
| 5.14 | Catalog header count from data (49); drop the "about 140" footnote. | Fix now |
| 5.15 | Low sun 03: plain sentence, formula behind "How we figure it". B-106 keeps its formula. | Fix now (B-106 defer) |
| 5.16 | Draw D-101 drip sheet, or retitle Build 02c as D-101 for alpha. | Fix now |
| 5.17 | G-001 sheet index built from the sheets actually in the user's set. | Fix now |
| 5.18 | Member home uses the Returning 04/06 rotation sample. | Fix now |
| 5.19 | Show both hardening-off methods with sources. | Defer |
| 5.20 | One renewal rule; remove "starting guesses" from customer copy (payments are Release 2). | Defer |
| 5.21 | Verify each image's tool; credit "AI illustration" plus the tool. | Fix now |
| 5.22 | Mark answered canvas stickies decided, with dates. | Fix now |
| 5.23 | Rewrite Build 01 and 02c slogans in the voice guide's pattern. | Fix now |
