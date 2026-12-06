import type { AILang, AILevel } from './aiClient';

export const AI_CONFIG_KEY = '4h2m_ai_config';

export interface StoredAIConfig {
  level: AILevel;
  lang: AILang;
  widgetOpen: boolean;
}

const DEFAULT_CONFIG: StoredAIConfig = {
  level: 'technicien',
  lang: 'fr',
  widgetOpen: false,
};

export function readAIConfig(): StoredAIConfig {
  try {
    const raw = window.localStorage.getItem(AI_CONFIG_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<StoredAIConfig>;
    const level: AILevel =
      parsed.level === 'debutant' || parsed.level === 'technicien' || parsed.level === 'ingenieur'
        ? parsed.level
        : DEFAULT_CONFIG.level;
    const lang: AILang =
      parsed.lang === 'fr' || parsed.lang === 'en' || parsed.lang === 'ar'
        ? parsed.lang
        : DEFAULT_CONFIG.lang;
    return {
      level,
      lang,
      widgetOpen: Boolean(parsed.widgetOpen),
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function writeAIConfig(next: Partial<StoredAIConfig>): StoredAIConfig {
  const merged = { ...readAIConfig(), ...next };
  try {
    window.localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(merged));
    window.dispatchEvent(new CustomEvent('4h2m-ai-config-changed', { detail: merged }));
  } catch {
    // Stockage local indisponible
  }
  return merged;
}
