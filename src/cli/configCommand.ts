import { ConfigManager, maskApiKey } from '../config';
import { colors } from '../utils/colors';

const KEY_MAP: Record<string, string> = {
  'base-url': 'ai.baseUrl',
  'baseUrl': 'ai.baseUrl',
  'api-key': 'ai.apiKey',
  'apiKey': 'ai.apiKey',
  'model': 'ai.model',
  'default-shell': 'defaultShell',
  'defaultShell': 'defaultShell',
};

const DISPLAY_KEYS = [
  { display: 'base-url', path: 'ai.baseUrl', desc: 'AI API 基础 URL' },
  { display: 'api-key', path: 'ai.apiKey', masked: true, desc: 'AI API 密钥' },
  { display: 'model', path: 'ai.model', desc: 'AI 模型名称' },
  { display: 'default-shell', path: 'defaultShell', desc: '默认 Shell' },
];

const VALID_KEYS = Object.keys(KEY_MAP);

function printHelp(): void {
  console.log(`${colors.highlight('用法:')} ai-cmd config <命令> [选项]`);
  console.log('');
  console.log(colors.highlight('命令:'));
  console.log(`  ${colors.success('list')}              列出所有配置项`);
  console.log(`  ${colors.success('get <key>')}         获取单个配置项的值`);
  console.log(`  ${colors.success('set <key> <value>')} 设置配置项`);
  console.log(`  ${colors.success('delete <key>')}      删除配置项`);
  console.log('');
  console.log(colors.highlight('支持的配置键:'));
  console.log(`  ${colors.info('base-url, baseUrl')}       AI API 基础 URL`);
  console.log(`  ${colors.info('api-key, apiKey')}         AI API 密钥`);
  console.log(`  ${colors.info('model')}                   AI 模型名称`);
  console.log(`  ${colors.info('default-shell, defaultShell')}  默认 Shell`);
  console.log('');
  console.log(colors.highlight('示例:'));
  console.log(`  ${colors.muted('ai-cmd config list')}`);
  console.log(`  ${colors.muted('ai-cmd config set base-url https://api.openai.com/v1')}`);
  console.log(`  ${colors.muted('ai-cmd config set api-key sk-xxx')}`);
  console.log(`  ${colors.muted('ai-cmd config set model gpt-4o-mini')}`);
}

function resolveKey(key: string): string | null {
  return KEY_MAP[key] || null;
}

function formatValue(path: string, value: any, masked: boolean = false): string {
  if (value === undefined || value === null || value === '') {
    return colors.muted('<未设置>');
  }
  if (masked && typeof value === 'string') {
    return maskApiKey(value);
  }
  return String(value);
}

async function handleList(configManager: ConfigManager): Promise<void> {
  const config = await configManager.load();
  console.log('');
  console.log(colors.highlight('当前配置:'));
  console.log('');
  for (const { display, path, masked, desc } of DISPLAY_KEYS) {
    const keys = path.split('.');
    let value: any = config;
    for (const key of keys) {
      if (value === undefined || value === null) {
        value = undefined;
        break;
      }
      value = value[key as keyof typeof value];
    }
    const displayValue = formatValue(path, value, masked);
    console.log(`  ${colors.info(display.padEnd(15))} ${displayValue}  ${colors.muted(desc)}`);
  }
  console.log('');
}

async function handleGet(configManager: ConfigManager, key: string): Promise<void> {
  const path = resolveKey(key);
  if (!path) {
    console.error(`${colors.error('错误:')} 未知的配置键 "${key}"`);
    console.error(`支持的键: ${VALID_KEYS.join(', ')}`);
    process.exit(1);
  }

  const value = await configManager.get(path);
  const isMasked = path === 'ai.apiKey';
  console.log(formatValue(path, value, isMasked));
}

async function handleSet(configManager: ConfigManager, key: string, value: string): Promise<void> {
  const path = resolveKey(key);
  if (!path) {
    console.error(`${colors.error('错误:')} 未知的配置键 "${key}"`);
    console.error(`支持的键: ${VALID_KEYS.join(', ')}`);
    process.exit(1);
  }

  await configManager.set(path, value);
  const displayValue = path === 'ai.apiKey' ? maskApiKey(value) : value;
  console.log(`${colors.success('✓')} 已设置 ${colors.info(key)} = ${displayValue}`);
}

async function handleDelete(configManager: ConfigManager, key: string): Promise<void> {
  const path = resolveKey(key);
  if (!path) {
    console.error(`${colors.error('错误:')} 未知的配置键 "${key}"`);
    console.error(`支持的键: ${VALID_KEYS.join(', ')}`);
    process.exit(1);
  }

  await configManager.delete(path);
  console.log(`${colors.success('✓')} 已删除 ${colors.info(key)}`);
}

export async function handleConfigCommand(args: string[]): Promise<void> {
  const configManager = new ConfigManager();
  const subCommand = args[0];

  if (!subCommand || subCommand === '--help' || subCommand === '-h') {
    printHelp();
    return;
  }

  switch (subCommand) {
    case 'list':
      await handleList(configManager);
      break;
    case 'get':
      if (args.length < 2) {
        console.error(`${colors.error('错误:')} 请指定要获取的配置键`);
        console.error(`用法: ${colors.info('ai-cmd config get <key>')}`);
        process.exit(1);
      }
      await handleGet(configManager, args[1]);
      break;
    case 'set':
      if (args.length < 3) {
        console.error(`${colors.error('错误:')} 请指定要设置的配置键和值`);
        console.error(`用法: ${colors.info('ai-cmd config set <key> <value>')}`);
        process.exit(1);
      }
      await handleSet(configManager, args[1], args[2]);
      break;
    case 'delete':
      if (args.length < 2) {
        console.error(`${colors.error('错误:')} 请指定要删除的配置键`);
        console.error(`用法: ${colors.info('ai-cmd config delete <key>')}`);
        process.exit(1);
      }
      await handleDelete(configManager, args[1]);
      break;
    default:
      console.error(`${colors.error('错误:')} 未知的 config 子命令 "${subCommand}"`);
      console.error('');
      printHelp();
      process.exit(1);
  }
}
