# How accurate is the weekday median?

Does a six-month median beat the last reading for the same weekday and hour? The [saved run](outputs/summary.json) starts on 23 February 2026. It uses 182 days of training data and then scores the next 56 days, starting on 24 August. The last timestamp is 19 October at 15:00:20 UTC.

The split falls partway through a day. That's why the 56-day test spans 57 local calendar dates.

## Reading the results

The target is the number of free spaces published by Basel-Stadt. The three methods cover the same 12,051 test observations in this run.

- The median groups observations by garage, Zurich weekday and hour. Its profile stays fixed during the test.
- The baseline labelled `Previous week` in the saved CSV uses the most recent earlier observation for the same garage, weekday and local hour. A missing week can make that observation older than seven days. Later in the test, this can be a reading from an earlier test week. It would already have been available at prediction time.
- Ridge regression uses calendar features. The last 28 days of the training period determine the regularization strength. See [validation errors](outputs/ridge_model_selection.csv).

The median reduced mean absolute error by 4.72 spaces compared with the last matching reading. The 95% interval was 3.07 to 6.26 spaces. The bootstrap resamples whole local days 2,000 times so that readings from the same day stay together.

## When an estimate says there is space

The [one-hour replay](report.html#availability) uses the browser's median and schedule functions. Of 10,265 positive estimates, 115 coincided with zero spaces in the hourly feed. The reverse question gives a different answer. Of the 163 zero readings with an estimate, 115 came with a positive estimate.

Storchen accounts for 97 errors across 39 dates. At 14:00, 20 of its 47 positive estimates coincided with zero. Raising the minimum there from one to five spaces would have flagged 50 of the 97 errors, along with 71 correct positive estimates. At Bahnhof Süd all six errors came on one afternoon, even though the estimates exceeded 60. A small buffer would have missed the whole episode.

The [garage counts](outputs/availability.csv), [local hour breakdown](outputs/availability_by_hour.csv) and [cutoff comparison](outputs/availability_thresholds.csv) describe garage-hours. No visitor logs were available to weight those hours by actual demand. The site does not promise a space. The feed can show zero when access is restricted, and exceptional closures cannot be identified from these counts alone.

The original fixed profile scored 115 false positives in 11,995 positive estimates. It includes slots where the site would withhold a forecast. The replay uses the current rules and the latest usable historical capacity, with a fresh query one hour in advance. It cannot reconstruct what individual users saw. The historical CSV used here has SHA-256 digest `b093f071d6ce5121fafc3d6ce4bb644d1f1c3643d2e6c63d968bd6619b3624dc`.

## Run the study

Use Node.js 20 or later and Python 3.10 or later from the repository root. On Windows, install `tzdata` if Python cannot find the Europe/Zurich time zone.

```sh
python -m pip install -r requirements.txt
python -m unittest discover -s analysis/tests -v
python -m analysis.run_analysis --refresh
```

The last command downloads a rolling 240-day [export](https://data.bs.ch/explore/dataset/100014/) and replaces the local results and both HTML reports. The cutoff follows the newest clean reading in the selected garages. **A fresh download changes the test dates.** To repeat a run with the same input, keep a copy of `basel_parking/data/all_historical.csv` and run `python -m analysis.run_analysis` without `--refresh`. The original CSV is outside Git.

The garage list comes from the inclusion flags in [results.json](../basel_parking/results.json). Refreshing the CSV alone keeps that list fixed. The browser has separate checks for opening hours, visitor capacity and sample size. Its rolling estimates can differ from the study.

## Inspect a run

Open [report.html](report.html) locally or compare [quality checks](outputs/quality_audit.csv) against the [per-garage metrics](outputs/model_metrics.csv). The replay writes one row per target to `outputs/availability_rows.csv`. For individual model errors, inspect `outputs/holdout_predictions.csv` after a run. The local database is `outputs/basel_parking.sqlite`. See the [schema](sql/schema.sql) and [example queries](sql/quality_summary.sql).

## Publishing the report

The local HTML report includes its styles so it can be opened offline. The site build writes the same report with a separate stylesheet in `assets/study.css`. Publish the complete directory. The hosting policy blocks embedded CSS.
