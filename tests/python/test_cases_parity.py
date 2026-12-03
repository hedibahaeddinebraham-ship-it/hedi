# -*- coding: utf-8 -*-
"""Tests d'harmonisation structurelle entre les 4 études de cas HTML (Lot 2.3)."""

import os
import unittest

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


class TestCasesStructuralParity(unittest.TestCase):
    def test_all_four_cases_have_harmonized_features(self):
        for idx in (1, 2, 3, 4):
            html_path = os.path.join(ROOT_DIR, "public", "etudes", f"cas{idx}.html")
            self.assertTrue(os.path.isfile(html_path), f"Missing {html_path}")
            with open(html_path, "r", encoding="utf-8") as f:
                html = f.read()

            with self.subTest(case=f"cas{idx}"):
                self.assertIn("tab-presentation", html)
                self.assertIn("tab-synthese", html)
                self.assertIn("tab-fiabilite", html)
                self.assertIn("tab-methodologie", html)
                self.assertIn("<svg", html)
                self.assertIn("Rejouer", html)
                self.assertIn("applyTheme", html)
                self.assertIn("maintenance_portfolio_theme", html)
                if idx in (2, 3, 4):
                    self.assertIn("openCalculator", html)
                    self.assertIn("sortTable", html)


if __name__ == "__main__":
    unittest.main()
