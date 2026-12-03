# -*- coding: utf-8 -*-
"""Tests unitaires pour les métriques TRS / TRG et 6 grandes pertes du Cas 2."""

import json
import os
import re
import sys
import unittest

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

import cas2_generer


class TestCas2OEE(unittest.TestCase):
    def test_oee_trs_and_trg_match_decision_d1(self):
        oee = cas2_generer.calculate_oee_metrics()
        self.assertEqual(oee["temps_ouverture_h"], 500.0)
        self.assertEqual(oee["temps_requis_h"], 460.0)
        self.assertEqual(oee["temps_fonctionnement_h"], 380.0)

        self.assertAlmostEqual(oee["disponibilite_pct"], 82.61, places=2)
        self.assertAlmostEqual(oee["performance_pct"], 78.58, places=2)
        self.assertAlmostEqual(oee["qualite_pct"], 97.77, places=2)

        # Décision D1 : TRS = 63.47%, TRG = 58.39%, Cible = 82.9%, Gain = +19.4 pts
        self.assertAlmostEqual(oee["trs_global_pct"], 63.47, places=2)
        self.assertAlmostEqual(oee["trg_global_pct"], 58.39, places=2)
        self.assertAlmostEqual(oee["trs_cible_pct"], 82.90, places=2)
        self.assertAlmostEqual(oee["gain_trs_pts"], 19.4, places=1)

        # D * P * Q == TRS
        prod = (oee["disponibilite_pct"] / 100.0) * (oee["performance_pct"] / 100.0) * (oee["qualite_pct"] / 100.0) * 100.0
        self.assertAlmostEqual(prod, oee["trs_global_pct"], delta=0.03)

    def test_six_big_losses_sum_equals_lost_required_time(self):
        oee = cas2_generer.calculate_oee_metrics()
        total_losses = sum(oee["six_big_losses"].values())
        expected_lost = oee["temps_requis_min"] - oee["temps_utile_min"]
        self.assertAlmostEqual(total_losses, expected_lost, delta=2.0)

    def test_generated_cas2_html_contains_63_47_and_no_stale_58_4_trs(self):
        html_path = os.path.join(ROOT_DIR, "public", "etudes", "cas2.html")
        self.assertTrue(os.path.isfile(html_path))
        with open(html_path, "r", encoding="utf-8") as f:
            html = f.read()

        m = re.search(r"const PAYLOAD = (\{.*?\});", html)
        self.assertIsNotNone(m)
        payload = json.loads(m.group(1))
        self.assertAlmostEqual(payload["oee"]["trs_global_pct"], 63.47, places=2)
        self.assertAlmostEqual(payload["oee"]["trg_global_pct"], 58.39, places=2)

        html_body = html.replace(m.group(0), "")
        self.assertNotIn("TRS = 58.4%", html_body)
        self.assertNotIn("TRS initial de 58.4%", html_body)
        self.assertNotIn("TRS simulé : 58.4%", html_body)


if __name__ == "__main__":
    unittest.main()
