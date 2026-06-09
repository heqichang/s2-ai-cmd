import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import type { AppConfig } from './types';

export function maskApiKey(apiKey: string): string {
  if (!apiKey || apiKey.length <= 8) {
    return '***';
  }
  const prefix = apiKey.slice(0, 4);
  const suffix = apiKey.slice(-4);
  return `${prefix}***${suffix}`;
}

function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function validateConfig(config: AppConfig): void {
  if (config.ai) {
    if (config.ai.baseUrl !== undefined && !isValidUrl(config.ai.baseUrl)) {
      throw new Error('Invalid baseUrl: must be a valid URL');
    }
    if (config.ai.apiKey !== undefined && config.ai.apiKey.trim() === '') {
      throw new Error('Invalid apiKey: must not be empty');
    }
    if (config.ai.model !== undefined && config.ai.model.trim() === '') {
      throw new Error('Invalid model: must not be empty');
    }
  }
}

function getNestedValue(obj: any, keyPath: string): any {
  const keys = keyPath.split('.');
  let value = obj;
  for (const key of keys) {
    if (value === undefined || value === null) {
      return undefined;
    }
    value = value[key];
  }
  return value;
}

function setNestedValue(obj: any, keyPath: string, value: any): void {
  const keys = keyPath.split('.');
  let current = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!(key in current) || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key];
  }
  current[keys[keys.length - 1]] = value;
}

function deleteNestedValue(obj: any, keyPath: string): void {
  const keys = keyPath.split('.');
  const stack: any[] = [];
  let current = obj;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!(key in current)) {
      return;
    }
    stack.push({ obj: current, key });
    current = current[key];
  }

  delete current[keys[keys.length - 1]];

  for (let i = stack.length - 1; i >= 0; i--) {
    const { obj, key } = stack[i];
    if (obj[key] && typeof obj[key] === 'object' && Object.keys(obj[key]).length === 0) {
      delete obj[key];
    } else {
      break;
    }
  }
}

export class ConfigManager {
  private configDir: string;
  private configPath: string;

  constructor(customConfigDir?: string) {
    if (customConfigDir) {
      this.configDir = customConfigDir;
    } else {
      const userProfile = process.env.USERPROFILE || os.homedir();
      this.configDir = path.join(userProfile, '.ai-cmd');
    }
    this.configPath = path.join(this.configDir, 'config.json');
  }

  async load(): Promise<AppConfig> {
    try {
      const content = await fs.readFile(this.configPath, 'utf-8');
      return JSON.parse(content) as AppConfig;
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        return {};
      }
      throw error;
    }
  }

  async save(config: AppConfig): Promise<void> {
    validateConfig(config);
    await fs.mkdir(this.configDir, { recursive: true });
    const content = JSON.stringify(config, null, 2);
    await fs.writeFile(this.configPath, content, 'utf-8');
    try {
      await fs.chmod(this.configPath, 0o600);
    } catch {
      // Windows may not support chmod, ignore
    }
  }

  async get(key: string): Promise<any> {
    const config = await this.load();
    return getNestedValue(config, key);
  }

  async set(key: string, value: any): Promise<void> {
    const config = await this.load();
    setNestedValue(config, key, value);
    await this.save(config);
  }

  async delete(key: string): Promise<void> {
    const config = await this.load();
    deleteNestedValue(config, key);
    await this.save(config);
  }

  async hasAIConfig(): Promise<boolean> {
    const config = await this.load();
    return !!(
      config.ai &&
      config.ai.baseUrl &&
      config.ai.apiKey &&
      config.ai.model
    );
  }
}
