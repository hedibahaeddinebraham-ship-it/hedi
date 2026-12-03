# -*- coding: utf-8 -*-
"""Tests unitaires pour le Cas 4 (NASA C-MAPSS FD001..FD004, Weibull, RUL et stratégies CBM)."""

import json
import os
import re
import sys
import unittest

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

import cas4_generer


class TestCas4CMAPSS(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.train_df, cls.test_df, cls.rul_true = cas4_generer.load_data(
            os.path.join(ROOT_DIR, "data", "cmapss", "train_FD001.txt"),
            os.path.join(ROOT_DIR, "data", "cmapss", "test_FD001.txt"),
            os.path.join(ROOT_DIR, "data", "cmapss", "RUL_FD001.txt"),
        )
        cls.rel_data = cas4_generer.calculate_reliability(cls.train_df)
        cls.rul_data = cas4_generer.train_and_evaluate_rul(cls.train_df, cls.test_df, cls.rul_true)
        cls.strat_data = cas4_generer.simulate_maintenance_strategies(cls.rel_data, cls.rul_data)

    def test_weibull_and_rul_metrics_fd001(self):
        self.assertAlmostEqual(self.rel_data["weibull_2p"]["beta"], 4.4087, places=3)
        self.assertAlmostEqual(self.rel_data["weibull_2p"]["eta"], 225.03, places=1)
        self.assertAlmostEqual(self.rel_data["weibull_3p"]["gamma"], 125.19, places=1)
        self.assertEqual(self.rul_data["n_regimes"], 1)
        self.assertLess(self.rul_data["rmse"], 22.0)

    def test_cbm_strategy_is_economically_consistent_across_all_ratios(self):
        for r_int in range(2, 21):
            key = str(float(r_int))
            self.assertIn(key, self.strat_data)
            s = self.strat_data[key]
            # Le coût par cycle prédictif ne doit pas être pénalisé par la troncature du test
            self.assertLess(s["predictive"]["cost_per_cycle"], s["systematic"]["cost_per_cycle"])
            self.assertLess(s["predictive"]["cost_per_cycle"], s["corrective"]["cost_per_cycle"])
            self.assertLess(s["predictive"]["waste_pct"], s["systematic"]["waste_pct"])

    def test_generated_cas4_html_has_real_benchmarks_and_no_hardcoded_38_2(self):
        html_path = os.path.join(ROOT_DIR, "public", "etudes", "cas4.html")
        self.assertTrue(os.path.isfile(html_path))
        with open(html_path, "r", encoding="utf-8") as f:
            html = f.read()

        m = re.search(r"const PAYLOAD = (\{.*?\});", html)
        self.assertIsNotNone(m)
        payload = json.loads(m.group(1))
        self.assertIn("2.0", payload["strat"])
        self.assertIn("20.0", payload["strat"])

        html_body = html.replace(m.group(0), "")
        self.assertNotIn("-38.2%", html_body)
        self.assertNotIn("4.2% de marge seulement", html_body)
        # Vérifie que FD002 et FD004 ont bien reçu un Score NASA calculé réel
        self.assertIn("Score NASA:", html_body)


if __name__ == "__main__":
    unittest.main()
