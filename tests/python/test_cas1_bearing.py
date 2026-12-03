# -*- coding: utf-8 -*-
"""
Tests unitaires pour la cinématique du roulement SKF 6312 et la cohérence du Cas 1.
Compatible avec `python -m unittest` et `pytest`.
"""

import os
import re
import sys
import unittest
import json

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

import cas1_generer


class TestSKF6312Kinematics(unittest.TestCase):
    def test_skf_6312_real_geometry_and_frequencies_1480rpm(self):
        info = cas1_generer.generate_bearing_frequencies()
        self.assertEqual(info["rpm"], 1480.0)
        self.assertEqual(info["nb_balls"], 8)
        self.assertAlmostEqual(info["ball_diam_mm"], 22.225, places=3)
        self.assertAlmostEqual(info["pitch_diam_mm"], 95.0, places=2)
        self.assertAlmostEqual(info["contact_angle_deg"], 0.0, places=2)

        # Valeurs exactes SKF 6312 à 1 480 tr/min (fr = 24.6667 Hz)
        self.assertAlmostEqual(info["fr"], 24.67, places=2)
        self.assertAlmostEqual(info["bpfi_order"], 4.936, places=3)
        self.assertAlmostEqual(info["bpfo_order"], 3.064, places=3)
        self.assertAlmostEqual(info["bsf_order"], 2.020, places=3)
        self.assertAlmostEqual(info["ftf_order"], 0.383, places=3)

        self.assertAlmostEqual(info["bpfi"], 121.75, places=2)
        self.assertAlmostEqual(info["bpfo"], 75.58, places=2)
        self.assertAlmostEqual(info["bsf"], 49.83, places=2)
        self.assertAlmostEqual(info["ftf"], 9.45, places=2)
        self.assertAlmostEqual(info["bpfi_minus_fr"], 97.08, places=2)
        self.assertAlmostEqual(info["bpfi_plus_fr"], 146.42, places=2)

    def test_kinematic_identities(self):
        for alpha in (0.0, 15.0, 40.0):
            info = cas1_generer.generate_bearing_frequencies(
                rpm=1800.0, nb=12, d=17.46, D=80.0, alpha=alpha
            )
            # Identité fondamentale : BPFI + BPFO = Z * fr
            self.assertAlmostEqual(
                info["bpfi"] + info["bpfo"], info["nb_balls"] * info["fr"], delta=0.05
            )
            # Identité fondamentale : BPFO = Z * FTF
            self.assertAlmostEqual(
                info["bpfo"], info["nb_balls"] * info["ftf"], delta=0.05
            )

    def test_invalid_inputs_raise_value_error(self):
        with self.assertRaises(ValueError):
            cas1_generer.generate_bearing_frequencies(rpm=-100.0)
        with self.assertRaises(ValueError):
            cas1_generer.generate_bearing_frequencies(nb=0)
        with self.assertRaises(ValueError):
            cas1_generer.generate_bearing_frequencies(d=100.0, D=95.0)

    def test_fft_peak_matches_bpfi_121_75(self):
        info = cas1_generer.generate_bearing_frequencies()
        fft = cas1_generer.generate_fft_spectra(info)
        freqs = fft["frequencies"]
        amps = fft["amp_critical"]
        max_idx = amps.index(max(amps))
        peak_freq = freqs[max_idx]
        # Le pic dominant du spectre critique doit être centré sur BPFI (121.75 Hz)
        self.assertLess(abs(peak_freq - info["bpfi"]), 1.5)

    def test_generated_cas1_html_has_no_stale_frequencies(self):
        html_path = os.path.join(ROOT_DIR, "public", "etudes", "cas1.html")
        self.assertTrue(os.path.isfile(html_path), "public/etudes/cas1.html doit exister")
        with open(html_path, "r", encoding="utf-8") as f:
            html = f.read()

        # Vérification du PAYLOAD JSON embarqué
        m = re.search(r"const PAYLOAD = (\{.*?\});", html)
        self.assertIsNotNone(m, "PAYLOAD JSON introuvable dans cas1.html")
        payload = json.loads(m.group(1))
        self.assertAlmostEqual(payload["bearing"]["bpfi"], 121.75, places=2)
        self.assertAlmostEqual(payload["bearing"]["bpfo"], 75.58, places=2)
        self.assertAlmostEqual(payload["bearing"]["bsf"], 49.83, places=2)
        self.assertAlmostEqual(payload["bearing"]["ftf"], 9.45, places=2)

        # Exclure le bundle Plotly.js et le PAYLOAD JSON (grille fréquentielle FFT) pour tester les textes/SVG/titres
        html_without_payload = html.replace(m.group(0), "")
        body_start = html_without_payload.find("<body>")
        self.assertNotEqual(body_start, -1)
        body_markup = html_without_payload[body_start:]

        for stale in ("118.2", "79.1", "9.87", "51.8", "93.5", "142.9", "4.793", "3.207"):
            self.assertNotIn(stale, body_markup, f"Valeur obsolète détectée dans le contenu cas1.html : {stale}")


if __name__ == "__main__":
    unittest.main()
