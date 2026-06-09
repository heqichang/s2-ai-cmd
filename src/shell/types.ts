export type ShellType = 'pwsh' | 'powershell' | 'cmd';

export interface ShellInfo {
  name: ShellType;
  path: string;
  version: string;
  priority: number;
}

export interface CommandResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}
