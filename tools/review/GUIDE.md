# Daily update guide: World Conflict Debrief

The dashboard is one file: `src/components/WorldConflictDebrief.jsx`. The scripts here check it.

    cd tools/review && npm i
    node lint.mjs      # data checks, must print "data ok"
    node build.mjs     # writes out/index.html, the review copy
    python3 check.py   # opens every tab and fold at phone width, must end with ERR [] and exit 0
    cd ../.. && npx vite build   # the real site must build

Look at the pictures in `tools/review/out/` (v_today, v_theaters, v0 to v5) before finishing.

## Editing
`ed.mjs` parses the file so items can be replaced safely: `new Ed(src)`, `e.all`, `e.ms`, `e.t(node)`, `e.commit()`, `e.rep(old,new,count)`.
Replace a whole constant by finding its VariableDeclarator and overwriting `init`. Do not rely on line numbers.

## Data to update
- `BUILD_NUMBER` (+1), `REPORT_NOW` (now, UTC), `FIGURES`
- `LOSSES.ukraine` (all rows), `CASUALTIES` (one point per reported day), `HISTORICAL.ruPersonnelTotal` last point, and the text labels "killed/wounded per day, Dec 23–27", "Daily losses: …" and "basis: … report". The 5-day average is calculated.
- `NEWS_ALL`: `{id,confidence,conflictId,severity,icon,headline,conflict,conflictColor,publishedAt,lead?,bullets[],impact,impactColor}`. Exactly one `lead`. Every bullet ends with "— Source". Remove stories that newer ones replace.
- `BRIEFING`, `UKRAINE_BRIEFING`, `IRAN_BRIEFING`, `ESCALATION_BRIEFING`: `{summaryShort,summary,assessment:[{cat,text}],watch,generatedAt}`. `GREAT_POWERS_WEEKLY` on Sundays (it has no `sections`).
- `ESCALATION_RISKS` (levels SEVERE, HIGH, ELEVATED, MODERATE, LOW). The header shows the highest. Say "Raised from X on <date>" when a level changes.
- `TODAYS_MOVERS`, `CONFLICTS` (summary cards), `EVENTS` (timelines), `KEY_EVENTS`, `POLITICAL_CALENDAR`, `ENERGY_DISRUPTIONS`, `NATO_FLANK_INCIDENTS`
- `TAB_UPDATES` (the "Latest" panel of each tab): newest first, at most 6, `{d,x,s}`, no full stop at the end of `x`.
- `BRENT_LATEST`, `NATIONAL_GAS_LATEST`, `US_DIESEL_LATEST` and their chart points: confirmed settlements only.
- Sweep for old dates and for text that newer events have made wrong.

## Editorial rules
- Publish only what a source fetched in this run supports. Write no detail (names, numbers, motives) that is not in the source.
- Attribute claims by warring parties. Give both figures when reliable sources differ.
- One reliable source is enough for an attributed claim; casualty totals and risk-level changes need two.
- If a figure has no new report, keep the old one with its date. Never estimate.
- Plain, neutral, short sentences. US spelling. No straight double quotes inside strings.

## Design decisions made by the owner: do not change
- Eight sections, one swipeable tab row that sticks under the header. No new tabs.
- News, key numbers and maps are open; long background text is folded.
- No Key Figures tabs, no headline ticker, no green bar, no Iran radar, no cyber incident logs. The flag intros stay.
- Support link and the restricted file stay in the footer. Never remove, hide, encrypt or replace `public/restricted-file.jpg`, and never remove its password prompt or the `data-restricted-file` attribute. The photo is public on purpose. Do not touch `src/routes/api/restricted.ts` or any secret.
