# -*- coding: utf-8 -*-
"""Tests de parité entre artifacts/cases_summary.json, React et le livrable (Lot 5.1)."""

import json
import os
import unittest

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


class TestSyncParity(unittest.TestCase):
    def test_master_json_matches_react_json_and_livrable(self):
        art_path = os.path.join(ROOT_DIR, "artifacts", "cases_summary.json")
        react_path = os.path.join(ROOT_DIR, "src", "data", "casesSummary.generated.json")
        self.assertTrue(os.path.isfile(art_path))
        self.assertTrue(os.path.isfile(react_path))

        with open(art_path, "r", encoding="utf-8") as f:
            art = json.load(f)
        with open(react_path, "r", encoding="utf-8") as f:
            react = json.load(f)

        self.assertEqual(art["cas1"], react["cas1"])
        self.assertEqual(art["cas2"], react["cas2"])
        self.assertEqual(art["cas3"], react["cas3"])
        self.assertEqual(art["cas4"], react["cas4"])

        # Vérification des valeurs clés harmonisées
        self.assertAlmostEqual(art["cas1"]["bearing"]["bpfi"], 121.75, places=2)
        self.assertAlmostEqual(art["cas2"]["oee"]["trs_global_pct"], 63.47, places=2)
        self.assertAlmostEqual(art["cas2"]["oee"]["trg_global_pct"], 58.39, places=2)
        self.assertEqual(art["cas3"]["save"]["gain_kwh_an"], 291003)

        for idx in (1, 2, 3, 4):
            pub = os.path.join(ROOT_DIR, "public", "etudes", f"cas{idx}.html")
            liv = os.path.join(ROOT_DIR, "livrable_etudes_de_cas", "etudes", f"cas{idx}.html")
            self.assertEqual(os.path.getsize(pub), os.path.getsize(liv))


if __name__ == "__main__":
    unittest.main()
