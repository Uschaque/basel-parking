import sys
import unittest
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from run_analysis import availability_stats, replay_counts


class AvailabilityTests(unittest.TestCase):
    def test_denominators(self):
        frame = pd.DataFrame({"free": [0, 0, 0, 4, 1, 0, None], "local_date": ["d"] * 7})
        estimates = pd.Series([1, 5, 0, 1, 8, None, 2])
        result = availability_stats(frame, estimates)
        self.assertEqual(result["shown"], 5)
        self.assertEqual(result["false_pct_of_positive"], 50)
        self.assertEqual(result["missed_pct_of_zero"], 66.6667)
        self.assertEqual(result["dates_with_errors"], 1)
        stricter = availability_stats(frame, estimates, 5)
        self.assertEqual(stricter["false_available"], 1)
        self.assertEqual(stricter["useful_withheld"], 1)

    def test_no_forecast_is_not_zero_risk(self):
        frame = pd.DataFrame({"free": [0], "local_date": ["d"]})
        result = availability_stats(frame, pd.Series([float("nan")]))
        self.assertIsNone(result["false_pct_of_positive"])
        self.assertIsNone(result["missed_pct_of_zero"])

    def test_replay_rounds_half_up_and_ignores_target(self):
        target = pd.Timestamp("2026-10-14 12:00:20", tz="UTC")
        history = pd.DataFrame({
            "published_utc": [target - pd.Timedelta(weeks=i) for i in range(13)],
            "garage_id": "city", "total": 100, "free": [0] * 7 + [1] * 6,
        })
        targets = pd.DataFrame({"garage_id": ["city", "badbahnhof"], "hour": 14,
                                "published_utc": target,
                                "published_local": target.tz_convert("Europe/Zurich")})
        self.assertEqual(replay_counts(history, targets).tolist(), [1, "capacity"])
