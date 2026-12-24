# Daily practice content

`{targetLanguage}/{level}/patterns.yml` and `vocab.yml`, loaded by `../dailyLoader.js`.
Each day `useDailyPractice` picks 3 patterns (due reviews first, at least 1 new) and 5 words (at least 2 new); new items come in file order, so put the most useful items first.

All example sentences are original. Pattern `match` lists lowercase substrings that must all appear for a sentence to count as using the pattern (used offline and when the AI check is unavailable); contractions and curly apostrophes are normalized.

The iOS lock screen widget (English app) bundles the `en/beginner` and `en/intermediate` words and patterns as `ios/App/ChatMateWidget/widget-data.json`. After changing those files run `npm run widget:data` (from `frontend/`), commit the JSON, and ship a new TestFlight build. `src/__tests__/unit/widgetData.spec.js` fails while the JSON is out of date; CI does not run vitest, but the weekly chapter job does, so a stale JSON also blocks its push until the command is run. The widget uses `word`, `phonetic`, `meaning`, `example`, `note` (else the first 2 `collocations`) for words, and `pattern`, `meaning`, `when`, the shortest of `examples`, `mistake.wrong` and the first answer of `mistake.right` for patterns.

Fields the widget requires in every `en/beginner` and `en/intermediate` item (a missing or empty one makes `npm run widget:data` and `widgetData.spec.js` fail with the item's id and field name):

- Words (`vocab.yml`): `id`, `word`, `pos`, `phonetic`, `meaning`, `example.en`, `example.zh` (`pos` is not shown in the widget; it is required to keep the data consistent)
- Patterns (`patterns.yml`): `id`, `pattern`, `meaning`, `when`, and `en` and `zh` in every `examples[]` entry

`note`, `collocations` and `mistake` are optional. When a pattern's `mistake.right` has more than one answer, separate them with " / " (a slash with a space on each side); the widget shows only the first. In Chinese text write the ellipsis as "……". Only the widget data script converts six ASCII dots "......" to it; the app's daily practice screen shows the yml text as written. English keeps "...".
