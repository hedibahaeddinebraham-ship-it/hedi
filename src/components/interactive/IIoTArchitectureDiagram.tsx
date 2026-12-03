import React, { useState } from 'react';
import { Layers, Shield, Cpu, Network, Database, LayoutDashboard, Wrench, ChevronRight } from 'lucide-react';

interface ArchitectureLayer {
  level: string;
  name: string;
  purdueLevel: string;
  icon: React.ReactNode;
  components: string[];
  protocols: string[];
  latency: string;
  cybersecRequirement: string;
  description: string;
}

const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    level: 'Niveau 0',
    name: 'Procédé Physique & Capteurs Intelligents',
    purdueLevel: 'Purdue L0',
    icon: <Cpu className="w-5 h-5 text-cyan-400" />,
    components: ['Accéléromètres piézoélectriques ICP', 'Sondes PT100 4 fils', 'Pinces de courant Rogowski', 'Capteurs de pression piézorésistifs', 'Sondes acoustiques ultrasons'],
    protocols: ['4-20 mA HART', 'IO-Link (IEC 61131-9)', 'TEDS (IEEE 1451.4)', 'Signaux analogiques bruts'],
    latency: '< 1 ms (Temps réel strict)',
    cybersecRequirement: 'Sécurité physique, blindage CEM, détection de rupture de boucle de courant.',
    description: 'Conversion des grandeurs physiques (vibrations, température, flux magnétique, pression) en signaux analogiques ou numériques échantillonnés.'
  },
  {
    level: 'Niveau 1 & 2',
    name: 'Contrôle-Commande & Supervision SCADA / PLC',
    purdueLevel: 'Purdue L1 - L2',
    icon: <Network className="w-5 h-5 text-blue-400" />,
    components: ['Automates programmables (Siemens S7-1500, Rockwell ControlLogix)', 'Systèmes SCADA (Ignition, WinCC, Wonderware)', 'IHM / Pupitres opérateurs'],
    protocols: ['Modbus TCP', 'Profinet IRT', 'EtherNet/IP', 'OPC DA (legacy)'],
    latency: '1 ms à 50 ms',
    cybersecRequirement: 'Segmentation VLAN, contrôle d’accès basé sur les rôles (RBAC), mots de passe PLC cryptés.',
    description: 'Pilotage direct des séquences de fabrication, régulation en boucle fermée et alarmes de sécurité machine immédiates.'
  },
  {
    level: 'Niveau 3',
    name: 'Passerelle Edge Computing & Hub IIoT',
    purdueLevel: 'Purdue L3',
    icon: <Layers className="w-5 h-5 text-indigo-400" />,
    components: ['PC industriels Edge durcis', 'Passerelles IoT (Siemens IOT2050, Advantech)', 'Moteurs de règles locaux (Node-RED, eKuiper)'],
    protocols: ['OPC UA (IEC 62541)', 'MQTT Sparkplug B', 'TLS 1.3 / mTLS', 'CoAP'],
    latency: '50 ms à 500 ms',
    cybersecRequirement: 'Chiffrement de bout en bout, certificats X.509, conteneurs sécurisés (Docker / Podman).',
    description: 'Prétraitement local des flux à haute fréquence (calcul FFT, RMS, filtrage des bruits), agrégation et publication vers les serveurs centraux.'
  },
  {
    level: 'Niveau 4',
    name: 'Plateforme de Données & Moteurs Analytiques IA',
    purdueLevel: 'Purdue L4 / Cloud',
    icon: <Database className="w-5 h-5 text-purple-400" />,
    components: ['Bases de séries temporelles (InfluxDB, TimescaleDB)', 'Courtiers d’événements (Apache Kafka)', 'Modèles de Machine Learning (Python/PyTorch, Inférence RUL)'],
    protocols: ['REST API (JSON/OpenAPI)', 'gRPC', 'WebSockets', 'GraphQL'],
    latency: '1 s à quelques minutes',
    cybersecRequirement: 'DMZ industrielle (Norme IEC 62443-3-3), gestion des identités IAM, journalisation d’audit SIEM.',
    description: 'Stockage centralisé des séries chronologiques massives, exécution des algorithmes de pronostic PHM et détection précoce d’anomalies multi-machines.'
  },
  {
    level: 'Niveau 5',
    name: 'GMAO 4.0 & Tableaux de Bord Décisionnels',
    purdueLevel: 'Purdue L5 / Enterprise',
    icon: <LayoutDashboard className="w-5 h-5 text-teal-400" />,
    components: ['GMAO 4.0 / CMMS (Maximo, SAP PM, Coswin)', 'Systèmes ERP / MES', 'Dashboards SCADA Web & Alertes mobiles techniciens', 'Casques de Réalité Augmentée'],
    protocols: ['HTTPS / OAuth2', 'Webhooks', 'OData / SAP RFC'],
    latency: 'Temps transactionnel (secondes à heures)',
    cybersecRequirement: 'MFA obligatoire, conformité RGPD/NIS 2, sauvegardes chiffrées hors site.',
    description: 'Génération automatique des Ordres de Travail (OT) dès qu’une dérive pronostiquée est confirmée, ordonnancement des équipes et suivi du LCC.'
  }
];

export const IIoTArchitectureDiagram: React.FC = () => {
  const [selectedLayer, setSelectedLayer] = useState<ArchitectureLayer>(ARCHITECTURE_LAYERS[2]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Architecture Hybride OT / IT — Norme IEC 62443 & Modèle de Purdue
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Architecture de Données : Du Capteur à l'Ordre de Travail GMAO
          </h4>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-indigo-300 font-mono bg-indigo-950/80 px-2.5 py-1 rounded-full border border-indigo-800">
          <Shield className="w-3.5 h-3.5 text-indigo-400" />
          <span>Sécurité IEC 62443 SL2/3</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Layer Selection Stack */}
        <div className="lg:col-span-5 space-y-2">
          {ARCHITECTURE_LAYERS.map((layer) => {
            const isSelected = selectedLayer.level === layer.level;
            return (
              <button
                key={layer.level}
                onClick={() => setSelectedLayer(layer)}
                className={`w-full p-3.5 rounded-xl border text-left transition flex items-center justify-between ${
                  isSelected
                    ? 'bg-slate-800/90 border-cyan-400 shadow-md shadow-cyan-950/40 ring-1 ring-cyan-400'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isSelected ? 'bg-cyan-950 text-cyan-300' : 'bg-slate-900 text-slate-400'}`}>
                    {layer.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono uppercase font-bold text-cyan-400">
                        {layer.level}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        ({layer.purdueLevel})
                      </span>
                    </div>
                    <span className="text-xs font-bold text-white block mt-0.5">
                      {layer.name}
                    </span>
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 transition ${isSelected ? 'text-cyan-400 translate-x-1' : 'text-slate-400'}`} />
              </button>
            );
          })}
        </div>

        {/* Layer Deep Dive Details */}
        <div className="lg:col-span-7 bg-slate-950 rounded-xl border border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div>
                <span className="text-xs font-mono text-cyan-400 font-bold uppercase">
                  {selectedLayer.level} — Spécifications Techniques
                </span>
                <h5 className="text-base font-bold text-white mt-0.5">
                  {selectedLayer.name}
                </h5>
              </div>
              <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-slate-900 text-slate-300 border border-slate-700">
                Latence : {selectedLayer.latency}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              {selectedLayer.description}
            </p>

            <div className="space-y-4">
              {/* Protocols */}
              <div>
                <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5 font-semibold">
                  Protocoles Industriels & Standards
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedLayer.protocols.map((proto, i) => (
                    <span key={i} className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-cyan-950/70 text-cyan-300 border border-cyan-800/60">
                      {proto}
                    </span>
                  ))}
                </div>
              </div>

              {/* Hardware / Software components */}
              <div>
                <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5 font-semibold">
                  Composants Matériels & Logiciels Types
                </span>
                <ul className="space-y-1 text-xs text-slate-300">
                  {selectedLayer.components.map((comp, i) => (
                    <li key={i} className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                      <span>{comp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cybersecurity */}
              <div className="p-3 rounded-lg bg-indigo-950/40 border border-indigo-500/30">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-indigo-300 mb-1">
                  <Shield className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Exigences Cybersécurité (IEC 62443)</span>
                </div>
                <p className="text-xs text-indigo-200/90">
                  {selectedLayer.cybersecRequirement}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-400 font-mono flex justify-between">
            <span>Interopérabilité : OPC UA Part 1-14 / MQTT Sparkplug B</span>
            <span className="text-cyan-400">Purdue Model Compliant</span>
          </div>
        </div>
      </div>
    </div>
  );
};
