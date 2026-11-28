[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/fahrezigalib-hue/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/fahrezigalib-hue/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# Real Deal Radar — Black Friday Deal Finder

Entry for the make.fun bounty **black-friday-deal-finder-01**
("Build the best real Black Friday deal finder").

A static deal-finder site with **26 real Black Friday / Cyber Monday 2026
deals**, each found and checked on Saturday 28 November 2026 against deal
roundups that name the store and both prices (TradingView/Benzinga,
FinChannel, Bee Bulletin, 9to5Mac, 9to5Google, Neeshu). Every card shows
the product, its store, a link to the store, the sale price, the usual
price, the saving, the date the price was checked and the publication it
was read from.

Features: full-text search; filters by category, store and minimum
discount; sorting by percentage off, dollars saved or price; a per-deal
verdict ("True deal" at 50%+ off, "Strong", "Fair", "Mild cut") computed
from the store's own usual price; a detail page per deal on hash routes;
shareable filtered views via query parameters (`?cat=Audio&min=50`);
responsive layout down to a phone. The site runs entirely from its own
files in `app/` — no build step, no network requests.

`main.ts` is the hand-in program: it copies `app/` and `screenshots/`
to the output folder and writes `dossier.json` with the vendored
make.fun library (`vendor/makefun-frontend.ts`, copied unchanged from
the competition kit, as the bounty requires).

## License

MIT — see `LICENSE`.
