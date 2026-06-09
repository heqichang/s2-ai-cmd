#!/usr/bin/env node

export * from './ai';
export * from './config';
export * from './shell';
export * from './cli';
export * from './utils';
export { VERSION, APP_NAME } from './constants';

import { InteractiveShell } from './cli/interactiveShell';
import { handleConfigCommand } from './cli/configCommand';
import { colors } from './utils/colors';
import { VERSION, APP_NAME } from './constants';

function printVersion(): void {
  console.log(`${colors.welcome(APP_NAME)} ${colors.version(VERSION)}`);
}

function printHelp(): void {
  console.log(`${colors.highlight('用法:')} ai-cmd [命令] [选项]`);
  console.log('');
  console.log(colors.highlight('命令:'));
  console.log(`  ${colors.success('shell')}              启动交互式 Shell（默认）`);
  console.log(`  ${colors.success('config')} <子命令>    管理配置`);
  console.log('');
  console.log(colors.highlight('选项:'));
  console.log(`  ${colors.info('-h, --help')}         显示帮助信息`);
  console.log(`  ${colors.info('-v, --version')}      显示版本号`);
  console.log('');
  console.log(colors.highlight('示例:'));
  console.log(`  ${colors.muted('ai-cmd')}              启动交互式 Shell`);
  console.log(`  ${colors.muted('ai-cmd shell')}        启动交互式 Shell`);
  console.log(`  ${colors.muted('ai-cmd config list')}  列出所有配置`);
  console.log(`  ${colors.muted('ai-cmd ai 列出文件')}   使用 AI 生成命令`);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0];

  if (command === '-v' || command === '--version') {
    printVersion();
    return;
  }

  if (!command || command === '-h' || command === '--help') {
    if (command === '-h' || command === '--help') {
      printHelp();
      return;
    }
    const shell = new InteractiveShell();
    await shell.start();
    return;
  }

  if (command === 'shell') {
    const shell = new InteractiveShell();
    await shell.start();
    return;
  }

  if (command === 'config') {
    await handleConfigCommand(args.slice(1));
    return;
  }

  console.error(`${colors.error('错误:')} 未知命令 "${command}"`);
  console.error('');
  printHelp();
  process.exit(1);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`${colors.error('错误:')} ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  });
}
