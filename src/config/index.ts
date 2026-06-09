export { ConfigManager, maskApiKey } from './configManager';
export type { AiConfig, AppConfig, ConfigKey } from './types';

import { ConfigManager } from './configManager';

const configManager = new ConfigManager();

export default configManager;
