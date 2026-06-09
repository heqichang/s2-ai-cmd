export interface AiConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface AppConfig {
  ai?: AiConfig;
  defaultShell?: string;
}

export type ConfigKey = 'ai.baseUrl' | 'ai.apiKey' | 'ai.model' | 'defaultShell';
