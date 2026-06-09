import { spawn } from 'child_process';
import { ShellType, CommandResult } from './types';

export class ShellExecutor {
  private shellPath: string;
  private shellName: ShellType;

  constructor(shellPath: string, shellName: ShellType) {
    this.shellPath = shellPath;
    this.shellName = shellName;
  }

  executeCommand(command: string, cwd?: string): Promise<CommandResult> {
    return new Promise((resolve, reject) => {
      let args: string[];

      if (this.shellName === 'pwsh' || this.shellName === 'powershell') {
        args = ['-NoProfile', '-NonInteractive', '-Command', command];
      } else if (this.shellName === 'cmd') {
        args = ['/c', command];
      } else {
        reject(new Error(`Unsupported shell: ${this.shellName}`));
        return;
      }

      const child = spawn(this.shellPath, args, {
        cwd,
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      let stdout = '';
      let stderr = '';

      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('error', (err) => {
        reject(err);
      });

      child.on('close', (exitCode) => {
        resolve({
          stdout,
          stderr,
          exitCode: exitCode ?? -1,
        });
      });
    });
  }
}
