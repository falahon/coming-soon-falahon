# Falahon: coming soon

The opening page for [falahon.com](https://falahon.com). It counts down to **1 February 2027** and tells the story behind the name.

![Falahon coming soon page](screenshots/preview.png)

## The idea

*Falah* comes from a root that first meant to cultivate the earth, so the countdown is a field. Each seed is one day from 1 December 2026 to 1 February 2027. Past days have sprouted, and older sprouts are taller. The star marks opening day.

Move over the field, or tap it, to see each date.

## Brand

Copy, colours, type and logos follow the Falahon Brand Guidelines v1.0.

| Token | Hex | Use |
| --- | --- | --- |
| Falah Green | `#0B6E4F` | Buttons, links, countdown, story section |
| Sunrise | `#E8743B` | The star only |
| Field Green | `#6DA895` | Field illustration |
| Ink | `#0E1A15` | Text |
| Canvas | `#FBFAF7` | Background |

Headings use Plus Jakarta Sans and body text uses Inter. Both are self-hosted under the SIL Open Font License.

## Run locally

```bash
npm start
```

Open http://localhost:8000. There is no build step.

## Check

```bash
npm run lint
npm test
```

## Change the opening date

1. Update `LAUNCH_AT` in `js/launch.js`. `SEASON_START` sets the first seed.
2. Update the date in `index.html` and `images/og-image.png`.
3. Update the expected dates in `tests/launch.test.js`.

## Deploy

Pull requests run the checks. A push to `main` also deploys to GitHub Pages. Set **Settings > Pages > Source** to **GitHub Actions** once before the first deploy.
