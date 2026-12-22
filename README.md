# Basel Parking

[Open Basel Parking](https://basel-parkings.netlify.app/) · [Read the parking study](https://basel-parkings.netlify.app/data-study.html)

If you're driving into Basel now, the last reading from a car park is useful. If you're arriving on Saturday at 11, today's reading tells you very little. Choose an arrival time to see how many spaces were usually free at that hour on past Saturdays.

The site works in English, German and French. You can filter by vehicle height. The site lists available car parks first, ordered by proximity to your destination. Distances are straight-line estimates.

## What does zero mean?

![Two car parks with simulated readings. Clarahuus has no count. Storchen reports zero free spaces.](docs/preview.png)

*Example with simulated data.* Both garages report that they're open. Storchen reports zero free spaces. Clarahuus sends no count, so its card shows `n/a` and leaves out the occupancy bar.

The browser checks [Basel-Stadt's live feed](https://data.bs.ch/explore/dataset/100088/) every minute while the tab is visible. A download can succeed even when a garage has stopped reporting. That's why [liveValue](basel_parking/app.js) checks the timestamp on each reading and hides the count after 15 minutes.

## What if last Saturday was unusual?

For a Saturday at 11, one option is to reuse the most recent Saturday reading at 11. If last Saturday is missing, that reading can be two weeks old. I compared this with the median of the matching readings over 26 weeks. The median had a smaller average error at all nine garages in the study.

| Method | Mean absolute error in spaces |
| --- | ---: |
| Historical median | 16.72 |
| Last matching reading | 21.44 |
| Ridge regression with calendar features | 39.88 |

These numbers come from [12,051 observations](analysis/outputs/summary.json) between 24 August and 19 October 2026. They measure agreement with later public reports. The average hides a wide spread. With the median, the error averaged 3.53 spaces at Aeschen and 44.54 at Badischer Bahnhof.

The live site withholds estimates for Badischer Bahnhof because the sources disagree on visitor capacity. The [study](analysis/README.md) keeps it in the comparison. The [results by garage](analysis/outputs/model_metrics.csv) give the full comparison.

## When does the estimate send you to a full garage?

In a [one-hour replay](analysis/README.md#when-an-estimate-says-there-is-space), the feed reported zero for 115 of 10,265 positive estimates. At Storchen alone, 20 of 47 positive estimates for 14:00 turned out to be zero. A citywide average is a poor guide to that particular trip.

## Run locally

The built site is in this repository. From its root, run

```sh
python -m http.server 8000 --directory basel-parking-netlify
```

Open [localhost:8000](http://localhost:8000). The browser calls Basel-Stadt directly, so it needs an internet connection for parking data. No API key or local database is required.

## Work on the code

- [Browser app](basel_parking/README.md) covers the data checks, how to rebuild and how to run browser tests.
- [Python study](analysis/README.md) explains the time split, the source export and how to rerun the analysis.

Run the application and site checks from the repository root with Node.js 20 or later.

```sh
npm test
```

## Sources

Basel-Stadt publishes [current readings](https://data.bs.ch/explore/dataset/100088/) and [hourly history](https://data.bs.ch/explore/dataset/100014/) under CC BY 4.0. Opening hours and height limits come from [Parkleitsystem Basel](https://www.parkleitsystem-basel.ch/) and need occasional manual checks. The site uses [Atkinson Hyperlegible Next](basel_parking/assets/FONT-LICENSE.txt).
