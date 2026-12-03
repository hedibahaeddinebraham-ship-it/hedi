# -*- coding: utf-8 -*-
"""Tests unitaires pour la baseline énergétique, les fuites et le ROI du Cas 3."""

import json
import os
import re
import sys
import unittest

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

import cas3_generer


class TestCas3Energy(unittest.TestCase):
    def test_baseline_and_leak_volume_consistency(self):
        base = cas3_generer.calculate_energy_baseline()
        self.assertEqual(base["heures_sous_pression_an"], 6500)
        self.assertEqual(base["volume_annuel_nm3"], 7800000)
        self.assertEqual(base["conso_annuelle_kwh"], 1176000)
        self.assertEqual(base["volume_fuite_annuel_nm3"], 2470000)
        self.assertAlmostEqual(base["taux_fuite_initial_pct"], 31.67, places=2)
        self.assertAlmostEqual(base["puissance_specifique_moyenne"], 0.1508, places=4)

    def test_savings_4_actions_and_prorata_leaks(self):
        base = cas3_generer.calculate_energy_baseline()
        sav = cas3_generer.calculate_savings_and_roi(base)

        self.assertEqual(len(sav["actions"]), 4)
        sum_kwh = sum(a["kwh"] for a in sav["actions"])
        self.assertEqual(sum_kwh, sav["gain_kwh_an"])
        self.assertEqual(sav["gain_kwh_an"], 291003)
        self.assertEqual(sav["gain_eur_an"], 46560)
        self.assertAlmostEqual(sav["roi_mois"], 3.7, places=1)
        self.assertAlmostEqual(sav["co2_evite_tonnes_an"], 15.1, places=1)

        # Somme des coûts de fuites par zone == gain du colmatage des fuites (à l'arrondi près)
        sum_leaks_eur = sum(f["cout_annuel_eur"] for f in sav["fuites_detail"])
        self.assertLessEqual(abs(sum_leaks_eur - sav["actions"][0]["eur"]), 5)

    def test_generated_cas3_html_matches_payload(self):
        html_path = os.path.join(ROOT_DIR, "public", "etudes", "cas3.html")
        self.assertTrue(os.path.isfile(html_path))
        with open(html_path, "r", encoding="utf-8") as f:
            html = f.read()

        m = re.search(r"const PAYLOAD = (\{.*?\});", html)
        self.assertIsNotNone(m)
        payload = json.loads(m.group(1))
        self.assertEqual(payload["save"]["gain_kwh_an"], 291003)
        self.assertAlmostEqual(payload["base"]["taux_fuite_initial_pct"], 31.67, places=2)


if __name__ == "__main__":
    unittest.main()
