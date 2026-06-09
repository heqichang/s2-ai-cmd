import * as readline from 'readline';
import * as path from 'path';
import * as fs from 'fs';
import { detectShell } from '../shell/shellDetector';
import { ShellExecutor } from '../shell/shellExecutor';
import { ConfigManager } from '../config/configManager';
import { AIClient } from '../ai/aiClient';
import { colors } from '../utils/colors';
import { Spinner } from '../utils/spinner';
import { VERSION, APP_NAME } from '../constants';
import type { ShellInfo, CommandResult } from '../shell/types';
import type { AIResponse } from '../ai/types';

export class InteractiveShell {
  private shellInfo!: ShellInfo;
  private shellExecutor!: ShellExecutor;
  private configManager!: ConfigManager;
  private aiClient: AIClient | null = null;
  private cwd: string;
  private rl!: readline.Interface;
  private isRunning: boolean = false;

  constructor() {
    this.cwd = process.cwd();
  }

  async start(): Promise<void> {
    try {
      this.shellInfo = await detectShell();
      this.shellExecutor = new ShellExecutor(this.shellInfo.path, this.shellInfo.name);
      
      this.configManager = new ConfigManager();
      const config = await this.configManager.load();
      
      if (config.ai && config.ai.baseUrl && config.ai.apiKey && config.ai.model) {
        this.aiClient = new AIClient(config.ai);
      }

      this.rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: '',
      });

      this.isRunning = true;
      this.setupSignalHandlers();

      this.printWelcome();

      this.showPrompt();

      this.rl.on('line', (input: string) => {
        this.rl.pause();
        this.handleInput(input).finally(() => {
          if (this.isRunning) {
            this.rl.resume();
          }
        });
      });

      this.rl.on('close', () => {
        this.isRunning = false;
        console.log(`\n${colors.success('再见！')}`);
        process.exit(0);
      });
    } catch (error) {
      console.error(`${colors.error('启动失败:')} ${error instanceof Error ? error.message : String(error)}`);
      process.exit(1);
    }
  }

  private printWelcome(): void {
    console.log(`${colors.welcome('╔══════════════════════════════════════╗')}`);
    console.log(`${colors.welcome('║')}  ${colors.welcome(`欢迎使用 ${APP_NAME} 交互式 Shell`)}      ${colors.welcome('║')}`);
    console.log(`${colors.welcome('║')}  版本 ${colors.version(VERSION)}                        ${colors.welcome('║')}`);
    console.log(`${colors.welcome('╚══════════════════════════════════════╝')}`);
    console.log('');
    
    const shellDisplayName = this.getShellDisplayName(this.shellInfo.name);
    console.log(`${colors.info('Shell:')} ${shellDisplayName} ${colors.muted(`(v${this.shellInfo.version})`)}`);
    
    if (this.aiClient) {
      console.log(`${colors.success('AI:')} 已启用 - 输入 ${colors.aiCommand('ai <描述>')} 生成命令`);
    } else {
      console.log(`${colors.warning('AI:')} 未配置 - 运行 ${colors.info('ai-cmd config')} 配置 AI 功能`);
    }
    
    console.log('');
    console.log(colors.muted('提示: 输入 help 查看帮助，exit 或 quit 退出'));
    console.log('');
  }

  private getShellDisplayName(name: string): string {
    const displayNames: Record<string, string> = {
      'pwsh': 'PowerShell Core',
      'powershell': 'Windows PowerShell',
      'cmd': '命令提示符 (CMD)',
    };
    return displayNames[name] || name;
  }

  private setupSignalHandlers(): void {
    process.on('SIGINT', () => {
      if (this.rl) {
        this.rl.write('\n');
        this.showPrompt();
      }
    });
  }

  showPrompt(): void {
    if (this.rl) {
      const promptText = `${colors.prompt(this.cwd)} ${colors.promptSymbol('>')} `;
      this.rl.setPrompt(promptText);
      this.rl.prompt();
    }
  }

  async handleInput(input: string): Promise<void> {
    const trimmedInput = input.trim();

    if (!trimmedInput) {
      this.showPrompt();
      return;
    }

    if (trimmedInput === 'exit' || trimmedInput === 'quit') {
      this.rl.close();
      return;
    }

    if (trimmedInput === 'help' || trimmedInput === '?') {
      this.printInteractiveHelp();
      this.showPrompt();
      return;
    }

    if (trimmedInput.toLowerCase().startsWith('ai ')) {
      await this.handleAICommand(trimmedInput.substring(3).trim());
      return;
    }

    await this.executeNormalCommand(trimmedInput);
  }

  private printInteractiveHelp(): void {
    console.log('');
    console.log(colors.highlight('可用命令:'));
    console.log('');
    console.log(`  ${colors.success('ai <描述>')}     使用 AI 生成 shell 命令`);
    console.log(`  ${colors.success('help')}           显示此帮助信息`);
    console.log(`  ${colors.success('exit / quit')}    退出交互式 Shell`);
    console.log('');
    console.log(colors.highlight('快捷键:'));
    console.log('');
    console.log(`  ${colors.info('Ctrl+C')}         取消当前输入`);
    console.log(`  ${colors.info('Ctrl+D')}         退出交互式 Shell`);
    console.log('');
    console.log(colors.highlight('配置 AI:'));
    console.log('');
    console.log(`  ${colors.muted('ai-cmd config set base-url <URL>')}`);
    console.log(`  ${colors.muted('ai-cmd config set api-key <KEY>')}`);
    console.log(`  ${colors.muted('ai-cmd config set model <MODEL>')}`);
    console.log('');
  }

  private async handleAICommand(userInput: string): Promise<void> {
    if (!userInput) {
      console.log(`${colors.warning('请输入要生成命令的描述')}`);
      console.log(colors.muted('  例如: ai 列出当前目录下的所有 txt 文件'));
      this.showPrompt();
      return;
    }

    if (!this.aiClient) {
      console.log('');
      console.log(`${colors.warning('⚠ AI 功能未配置')}`);
      console.log('');
      console.log('请先配置 AI 相关参数:');
      console.log(`  ${colors.info('ai-cmd config set base-url')} <API 基础 URL>`);
      console.log(`  ${colors.info('ai-cmd config set api-key')} <API 密钥>`);
      console.log(`  ${colors.info('ai-cmd config set model')} <模型名称>`);
      console.log('');
      console.log(colors.muted('运行 ai-cmd config --help 查看更多帮助'));
      console.log('');
      this.showPrompt();
      return;
    }

    const spinner = new Spinner('思考中...');
    spinner.start();
    
    try {
      const response: AIResponse = await this.aiClient.generateCommand(
        userInput,
        this.shellInfo.name
      );

      spinner.succeed('命令生成完成');

      console.log('');
      console.log(colors.highlight('生成的命令：'));
      console.log(`  ${colors.aiCommand(response.command)}`);
      
      if (response.explanation) {
        console.log('');
        console.log(colors.highlight('解释：'));
        console.log(`  ${colors.aiExplanation(response.explanation)}`);
      }
      
      console.log('');

      await this.askConfirmAndExecute(response.command);
    } catch (error) {
      spinner.fail('生成命令失败');
      console.error(`${colors.error('错误:')} ${error instanceof Error ? error.message : String(error)}`);
      this.showPrompt();
    }
  }

  private async askConfirmAndExecute(command: string): Promise<void> {
    const options = [
      `${colors.defaultOption('[y] 执行')}`,
      `${colors.info('[n] 取消')}`,
      `${colors.warning('[e] 编辑')}`,
    ].join('  ');
    
    const answer = await this.askQuestion(`${colors.question('是否执行命令?')} ${options} ${colors.muted('(默认: y)')} `);
    const trimmedAnswer = answer.trim().toLowerCase();

    if (trimmedAnswer === '' || trimmedAnswer === 'y') {
      await this.executeNormalCommand(command);
    } else if (trimmedAnswer === 'n') {
      console.log(`${colors.muted('已取消')}`);
      this.showPrompt();
    } else if (trimmedAnswer === 'e') {
      const editedCommand = await this.askQuestion(`${colors.question('编辑命令:')} `, command);
      if (editedCommand.trim()) {
        await this.executeNormalCommand(editedCommand);
      } else {
        console.log(`${colors.muted('已取消')}`);
        this.showPrompt();
      }
    } else {
      console.log(`${colors.warning('无效输入，已取消')}`);
      this.showPrompt();
    }
  }

  private askQuestion(query: string, defaultValue?: string): Promise<string> {
    return new Promise((resolve) => {
      this.rl.question(query, (answer: string) => {
        resolve(answer);
      });
      if (defaultValue !== undefined) {
        this.rl.write(defaultValue);
      }
    });
  }

  private async executeNormalCommand(command: string): Promise<void> {
    const cdMatch = command.match(/^cd\s+(.+)$/i);
    if (cdMatch) {
      this.handleCdCommand(cdMatch[1].trim());
      this.showPrompt();
      return;
    }

    try {
      const result: CommandResult = await this.shellExecutor.executeCommand(
        command,
        this.cwd
      );

      if (result.stdout) {
        process.stdout.write(result.stdout);
      }
      if (result.stderr) {
        process.stderr.write(result.stderr);
      }
      
      if (result.exitCode !== 0 && !result.stdout && !result.stderr) {
        console.log(colors.muted(`命令退出码: ${result.exitCode}`));
      }
    } catch (error) {
      console.error(`${colors.error('执行命令失败:')} ${error instanceof Error ? error.message : String(error)}`);
    }

    this.showPrompt();
  }

  private handleCdCommand(targetPath: string): void {
    let resolvedPath: string;

    if (path.isAbsolute(targetPath)) {
      resolvedPath = path.resolve(targetPath);
    } else {
      resolvedPath = path.resolve(this.cwd, targetPath);
    }

    try {
      const stat = fs.statSync(resolvedPath);
      if (stat.isDirectory()) {
        this.cwd = resolvedPath;
      } else {
        console.error(`${colors.error('cd:')} ${targetPath}: 不是目录`);
      }
    } catch {
      console.error(`${colors.error('cd:')} ${targetPath}: 系统找不到指定的路径`);
    }
  }
}
