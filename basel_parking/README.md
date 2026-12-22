# Browser app

Edit the source files here. The two standalone HTML files and the contents of `basel-parking-netlify/` are build outputs.

## Following a reading through the code

[app.js](app.js) contains the browser code and exports the calculation functions for Node tests.

1. `loadLive()` fetches dataset 100088 and keeps the most recent report for each garage. An undated duplicate cannot replace a dated reading.
2. `liveValue()` checks the publication time, operating status and counts. An open garage can still have a missing count. If only the capacity is missing, the free count remains useful.
3. `render()` uses the count for the card and the capacity for the occupancy bar. [i18n.js](i18n.js) supplies the labels in all three languages.

The timestamp on a card comes from the operator. The time beside Refresh tells you when the browser last fetched data. Compare the two when debugging an old reading.

## Whose clock is it?

At startup and roughly every 15 minutes, the browser checks the HTTP Date of the site's own index page. It accounts for the Age header and half the request time. If the check fails, the last offset stays in use, or zero on a first visit. The next live refresh retries. The standalone file has no server clock.

The app ignores an offset greater than a day, a response cached longer than a minute or a request that takes over five seconds. The request itself times out after three seconds. The provider's timestamp still determines when a reading expires.

## Future arrivals

For Saturday at 11, `historyURL()` requests Saturday observations for that hour over the preceding 182 days. `profilesFromRows()` keeps one reading per local date. This matters when the clocks go back and an hour occurs twice.

A garage needs at least 12 readings with a matching capacity. The newest comparable reading must be at most 14 days old. More than 1% invalid counts suppress the estimate for that time slot. The expandable range shows the middle half of past counts.

[config.json](config.json) contains the thresholds, height limits and opening hours. Check the operator's listing before changing a schedule. The site can't pick up last-minute changes from that file.

## Build and test

Run these commands from the repository root.

```sh
python -m pip install -r requirements.txt
python basel_parking/build_site.py
npm test
```

For the browser tests, install Playwright and Chromium.

```sh
npm ci
npx playwright install chromium
node basel_parking/tests/browser.v4.test.cjs
```

The test starts a local server. It first simulates readings and a network outage, then contacts the public API. To run only the simulated cases, set `BASEL_SKIP_LIVE=1` in your shell. Screenshots go to `basel_parking/tests/artifacts-v4/`.

## Automated checks

[GitHub Actions](../.github/workflows/checks.yml) tests the committed site, rebuilds it and checks for changes in the deployed HTML, scripts, styles and headers. The browser test uses a clock three minutes behind the server. It also checks a failed clock request and loads the study under the same policy as the home page.

CI runs with simulated feeds. For the live check, run `npm run test:browser` without `BASEL_SKIP_LIVE`. Only the time probe uses the public host's response headers because a local test server shares the computer's clock. Chromium loads the candidate site locally and reads actual parking data from Basel-Stadt.

## Deploy

Publish the whole [Netlify directory](../basel-parking-netlify/) so the browser receives the fonts, scripts, translated pages and headers. The local Python server ignores `_headers`. Check the deployed responses separately.

[build.py](build.py) belongs to the earlier data analysis. Use [build_site.py](build_site.py) for changes to the site.
