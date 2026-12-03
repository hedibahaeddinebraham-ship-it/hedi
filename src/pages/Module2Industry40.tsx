import React from 'react';
import { 
  Layers, 
  Cpu, 
  Network, 
  ShieldCheck, 
  Database, 
  LayoutDashboard, 
  ExternalLink, 
  Bookmark, 
  Printer, 
  AlertTriangle,
  ArrowRight,
  Workflow,
  Radio
} from 'lucide-react';
import { IIoTArchitectureDiagram } from '../components/interactive/IIoTArchitectureDiagram';
import { CMMSDashboardSimulator } from '../components/interactive/CMMSDashboardSimulator';
import { ConnectedMachineVisualizer } from '../components/interactive/ConnectedMachineVisualizer';
import { ScientificSectionPanel } from '../components/common/ScientificSectionPanel';
import { useFavorites } from '../context/FavoritesContext';

export const Module2Industry40: React.FC = () => {
  const { addFavorite, isFavorite, removeFavorite } = useFavorites();
  const pageId = 'module-2';
  const favoriteActive = isFavorite(pageId);

  const toggleBookmark = () => {
    if (favoriteActive) {
      removeFavorite(pageId);
    } else {
      addFavorite({
        id: pageId,
        title: 'Module 2 : Maintenance 4.0 & GMAO 4.0',
        category: 'Module de Recherche',
        path: '/module-2'
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-blue-500/30 shadow-2xl relative overflow-hidden backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800 font-mono text-xs font-bold">
              MODULE SCIENTIFIQUE 02
            </span>
            <span className="text-xs font-mono text-slate-400">
              Norme IEC 62443 & Architecture OPC UA
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleBookmark}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition border ${
                favoriteActive
                  ? 'bg-blue-950 border-blue-400 text-blue-300 font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{favoriteActive ? 'Favori Enregistré' : 'Ajouter aux Favoris'}</span>
            </button>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition"
            >
              <Printer className="w-3.5 h-3.5 text-blue-400" />
              <span>Imprimer Fiche</span>
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          Maintenance 4.0, IIoT & GMAO Nouvelle Génération
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-4xl">
          Étude des ruptures technologiques de l'Industrie 4.0 appliquées à la maintenance : Internet Industriel des Objets (IIoT), passerelles Edge durcies, protocoles d'interopérabilité (OPC UA, MQTT Sparkplug B), jumeaux numériques, cybersécurité OT selon l'IEC 62443 et interfaçage bidirectionnel avec la GMAO 4.0.
        </p>
      </div>

      {/* SECTION 1 : DÉFINITIONS & ENJEUX DE LA MAINTENANCE 4.0 */}
      <section className="space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Section 2.1 — Fondements Technologiques
          </span>
          <h2 className="text-xl font-bold text-white mt-0.5">
            L'Architecture Cyber-Physique 5C de l'Industrie 4.0 (Lee et al. 2015)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-300 leading-relaxed">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              <span>Du Système Déconnecté au Cyber-Physique</span>
            </h4>
            <p>
              La Maintenance 4.0 ne se résume pas à l'installation de capteurs sans fil. Elle repose sur la convergence des couches <strong>OT (Operational Technology)</strong> et <strong>IT (Information Technology)</strong>. Selon la structure 5C formalisée par le Pr. Jay Lee (2015) :
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-slate-400">
              <li>1. <strong>Connection (L0) :</strong> capteurs plug-and-play et protocoles industriels sans perte.</li>
              <li>2. <strong>Conversion (L1/L2) :</strong> transformation des signaux physiques en descripteurs d’état.</li>
              <li>3. <strong>Cyber (L3/L4) :</strong> jumeau numérique et calcul centralisé de la santé de l’actif.</li>
              <li>4. <strong>Cognition (L4) :</strong> diagnostic expert et arbitrage multicritère décisionnel.</li>
              <li>5. <strong>Configuration (L5) :</strong> feedback automatique vers le PLC ou l’OT GMAO.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-400" />
              <span>Jumeaux Numériques & Réalité Augmentée</span>
            </h4>
            <p>
              Conformément à la norme <strong>ISO 23247</strong>, le <em>Digital Twin</em> est la représentation virtuelle synchrone et continue de l'actif. Il permet :
            </p>
            <ul className="mt-2 space-y-1 text-slate-300 text-xs">
              <li>• La simulation des contraintes thermomécaniques en temps réel.</li>
              <li>• L'estimation des variables cachées non mesurables par capteurs physiques (observateurs d'état de Kalman).</li>
              <li>• Le guidage des techniciens en Réalité Augmentée (AR) superposant les consignes de sécurité LOTO, couples de serrage et historiques directement dans le champ visuel.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 2 : ARCHITECTURE IIoT DE BOUT EN BOUT */}
      <section className="space-y-4">
        <IIoTArchitectureDiagram />
      </section>

      {/* SECTION 3 : TABLEAU COMPARATIF MAINTENANCE TRADITIONNELLE VS 4.0 */}
      <section className="space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Section 2.3 — Comparatif des Paradigmes
          </span>
          <h2 className="text-xl font-bold text-white mt-0.5">
            Maintenance Traditionnelle vs Maintenance 4.0
          </h2>
        </div>

        <div className="overflow-x-auto bg-slate-950 rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-400 font-mono uppercase text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Dimension Clé</th>
                <th className="py-3 px-4">Maintenance Traditionnelle (3.0)</th>
                <th className="py-3 px-4">Maintenance 4.0 (Cyber-Physique)</th>
                <th className="py-3 px-4">Impact Mesurable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-slate-300">
              <tr className="hover:bg-slate-900/60">
                <td className="py-3 px-4 font-bold text-white font-mono">Déclencheur d'action</td>
                <td className="py-3 px-4 text-slate-400">Heures calendaires fixes ou panne visible.</td>
                <td className="py-3 px-4 text-cyan-300 font-bold">Dérive continue du Health Index & seuil ISO.</td>
                <td className="py-3 px-4 text-emerald-400 font-mono">+15% à +30% de durée de vie des pièces.</td>
              </tr>
              <tr className="hover:bg-slate-900/60">
                <td className="py-3 px-4 font-bold text-white font-mono">Collecte de données</td>
                <td className="py-3 px-4 text-slate-400">Rondes manuelles au thermomètre/stylo (mensuel).</td>
                <td className="py-3 px-4 text-cyan-300 font-bold">Télémétrie IIoT continue à haute fréquence (25 kHz).</td>
                <td className="py-3 px-4 text-emerald-400 font-mono">Suppression des pannes masquées brutales.</td>
              </tr>
              <tr className="hover:bg-slate-900/60">
                <td className="py-3 px-4 font-bold text-white font-mono">Gestion des Ordres (GMAO)</td>
                <td className="py-3 px-4 text-slate-400">Saisie papier ou saisie manuelle différée a posteriori.</td>
                <td className="py-3 px-4 text-cyan-300 font-bold">Génération automatique de l'OT avec pré-diagnostic.</td>
                <td className="py-3 px-4 text-emerald-400 font-mono">Réduction de 40% du temps administratif MDT.</td>
              </tr>
              <tr className="hover:bg-slate-900/60">
                <td className="py-3 px-4 font-bold text-white font-mono">Stock de pièces</td>
                <td className="py-3 px-4 text-slate-400">Surstockage préventif immobilisant la trésorerie.</td>
                <td className="py-3 px-4 text-cyan-300 font-bold">Approvisionnement juste-à-temps calé sur la RUL.</td>
                <td className="py-3 px-4 text-emerald-400 font-mono">-20% à -35% de valeur de stock immobilisé.</td>
              </tr>
              <tr className="hover:bg-slate-900/60">
                <td className="py-3 px-4 font-bold text-white font-mono">Cybersécurité</td>
                <td className="py-3 px-4 text-slate-400">Réseaux isolés supposés étanches (air-gap illusoire).</td>
                <td className="py-3 px-4 text-cyan-300 font-bold">Conformité IEC 62443, DMZ, certificats X.509, chiffrement.</td>
                <td className="py-3 px-4 text-emerald-400 font-mono">Résilience face aux ransomwares industriels.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 4 : TABLEAU COMPARATIF GMAO CLASSIQUE VS GMAO 4.0 */}
      <section className="space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Section 2.4 — Comparatif Logiciel
          </span>
          <h2 className="text-xl font-bold text-white mt-0.5">
            GMAO Traditionnelle vs GMAO 4.0 Interopérable
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block mb-1">
              GMAO Traditionnelle (Archivage Passif)
            </span>
            <ul className="space-y-2 mt-2">
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-500 mt-1 shrink-0" />
                <span>Base de données relationnelle fermée (Silo propriétaire SQL).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-500 mt-1 shrink-0" />
                <span>Nécessite la saisie manuelle de chaque compte-rendu par le technicien.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-500 mt-1 shrink-0" />
                <span>Incapable d'interagir directement avec les flux de capteurs SCADA.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-500 mt-1 shrink-0" />
                <span>Calcul rétrospectif du MTBF sans prévision temporelle.</span>
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/40 shadow-lg shadow-cyan-950/20">
            <span className="text-[10px] font-mono uppercase text-cyan-300 font-bold block mb-1">
              GMAO 4.0 (Plateforme Décisionnelle & Connectée)
            </span>
            <ul className="space-y-2 mt-2">
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 mt-1 shrink-0" />
                <span>Architecture microservices avec API REST, Webhooks et broker MQTT.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 mt-1 shrink-0" />
                <span>Déclenchement automatique d’OT lors d’un franchissement de seuil prédictif.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 mt-1 shrink-0" />
                <span>Synchronisation native avec l’ERP (stocks SAP/Oracle) et le MES (arrêts).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 mt-1 shrink-0" />
                <span>Applications mobiles tablettes en atelier avec plans 3D et accès RA.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 5 : TABLEAU DE BORD GMAO 4.0 INTERACTIF (DEMO SIMULATOR) */}
      <section className="space-y-4">
        <CMMSDashboardSimulator />
      </section>

      {/* SECTION 5.B : TÉLÉMÉTRIE LIVE MACHINE CONNECTÉE & FLUX EDGE (SIMULATEUR INTERACTIF) */}
      <section className="space-y-4">
        <div className="border-b border-slate-800 pb-2 flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase text-blue-400 font-semibold tracking-wider">
              Simulation Temps Réel
            </span>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Jumeau Numérique & Flux Télémétrique d'Actif Connecté
            </h3>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-blue-950 text-blue-300 border border-blue-800">
            OPC UA / MQTT Sparkplug B
          </span>
        </div>
        <ConnectedMachineVisualizer />
      </section>

      {/* SECTION 6 : CYBERSÉCURITÉ INDUSTRIELLE & NORME IEC 62443 */}
      <section className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
        <div className="border-b border-slate-800 pb-2 flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
              Cybersécurité Opérationnelle
            </span>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Exigences de Sécurité des Réseaux Industriels selon l'IEC 62443
            </h3>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
            Directive NIS 2 & Purdue Model
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-300 leading-relaxed">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-cyan-300">
              1. Segmentation Zones & Conduits
            </h4>
            <p>
              Interdiction formelle de connecter un automate PLC directement au réseau bureautique ou à Internet. Cloisonnement étanche par pare-feu industriels créant une DMZ (Demilitarized Zone) au Niveau 3.5.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-cyan-300">
              2. Chiffrement & Authentification
            </h4>
            <p>
              Utilisation obligatoire d’OPC UA avec certificats cryptographiques X.509 et suites de chiffrement Basic256Sha256. Interdiction des protocoles industriels en clair (Telnet, Modbus non chiffré sur réseaux ouverts).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-cyan-300">
              3. Niveaux de Sécurité (Security Levels SL)
            </h4>
            <p>
              L’IEC 62443-3-3 définit 4 niveaux : du SL 1 (protection contre les erreurs humaines involontaires) au SL 4 (résilience face à des attaques cyber-étatiques ciblées avec moyens sophistiqués).
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 7 : ÉTUDE DE CAS INDUSTRIELLE DÉTAILLÉE */}
      <section className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <span className="text-xs font-mono uppercase text-blue-400 font-semibold tracking-wider">
            Cas Industriel d'Application
          </span>
          <h3 className="text-lg font-bold text-white mt-0.5">
            Rétrofit IIoT & GMAO 4.0 d'un Atelier d'Usinage Aéronautique (18 Centres d'Usinage CNC 5 Axes)
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs text-slate-300 leading-relaxed">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-blue-300">
              1. Contexte & Problématique
            </h4>
            <p>
              Atelier d’usinage de pièces de turboréacteurs en titane. Situation initiale :
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-slate-400">
              <li>• 18 centres CNC hétérogènes (Siemens 840D, Heidenhain TNC, Fanuc 31i).</li>
              <li>• Saisie manuelle des pannes sur fiches papier en fin de poste (décalage de 4h à 8h).</li>
              <li>• Coût d’arrêt d’urgence broche : 1 800 € / heure d’immobilisation.</li>
              <li>• Taux de ressaisie erronée des causes racines en GMAO : 28 %.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-blue-300">
              2. Déploiement Technique & Architecture
            </h4>
            <p>
              Mise en œuvre d’un bus de données unifié selon le modèle RAMI 4.0 :
            </p>
            <ul className="mt-2 space-y-1 text-slate-300">
              <li>• Passerelles Edge durcies (IPC fanless) installées sur chaque armoire CNC, collectant les variables d’efforts, intensités et vibrations broche.</li>
              <li>• Traduction locale vers <strong>OPC UA (IEC 62541)</strong> avec modèle d’information Companion Spec for Machine Tools.</li>
              <li>• Sécurisation selon <strong>IEC 62443 SL-2</strong> : DMZ d’atelier, authentification TLS 1.3 et révocation de certificats.</li>
              <li>• Connecteur bidirectionnel automatique vers la GMAO Cloud via API REST et MQTT.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h4 className="font-bold text-white mb-2 font-mono uppercase text-blue-300">
              3. Résultats Quantifiés & Retour sur Investissement
            </h4>
            <p>
              Bilan audité après 12 mois d’exploitation continue :
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-emerald-400">
              <li>• Temps moyen de création d'un OT : de 4,5 heures à <strong>moins de 12 secondes</strong>.</li>
              <li>• MTTR moyen d'intervention : réduit de <strong>38 %</strong> grâce au diagnostic pré-embarqué.</li>
              <li>• Baisse des micro-arrêts masqués : <strong>-42 %</strong> par détection des anomalies de lubrification.</li>
              <li>• Investissement total de rétrofit (120 k€) amorti en <strong>7,8 mois</strong>.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* SCIENTIFIC EXTENSION PANEL (Requirements 2, 3, 4, 8, 9, 10) */}
      <ScientificSectionPanel moduleId="module-2" />
    </div>
  );
};
