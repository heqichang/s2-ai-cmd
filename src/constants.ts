const pkg = require('../package.json');

export const VERSION: string = pkg.version || '1.0.0';
export const APP_NAME: string = pkg.name || 'ai-cmd';
