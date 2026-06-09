import { exec } from 'child_process';
import { promisify } from 'util';
import { ShellInfo, ShellType } from './types';

const execAsync = promisify(exec);

interface ShellCandidate {
  name: ShellType;
  priority: number;
  versionCommand: string;
  versionRegex: RegExp;
}

const shellCandidates: ShellCandidate[] = [
  {
    name: 'pwsh',
    priority: 1,
    versionCommand: '--version',
    versionRegex: /PowerShell\s+(\S+)/i,
  },
  {
    name: 'powershell',
    priority: 2,
    versionCommand: '-NoProfile -Command "$PSVersionTable.PSVersion.ToString()"',
    versionRegex: /^(\S+)/,
  },
  {
    name: 'cmd',
    priority: 3,
    versionCommand: '/c ver',
    versionRegex: /Version\s+(\S+)/i,
  },
];

async function findShellPath(shellName: string): Promise<string | null> {
  try {
    const { stdout } = await execAsync(`where ${shellName}`);
    const paths = stdout.trim().split('\n');
    if (paths.length > 0 && paths[0].trim()) {
      return paths[0].trim();
    }
    return null;
  } catch {
    return null;
  }
}

async function getShellVersion(
  shellPath: string,
  candidate: ShellCandidate
): Promise<string | null> {
  try {
    const command = candidate.name === 'pwsh' 
      ? `"${shellPath}" ${candidate.versionCommand}`
      : candidate.name === 'powershell'
      ? `"${shellPath}" ${candidate.versionCommand}`
      : `"${shellPath}" ${candidate.versionCommand}`;
    
    const { stdout } = await execAsync(command);
    const match = stdout.trim().match(candidate.versionRegex);
    if (match && match[1]) {
      return match[1];
    }
    return 'unknown';
  } catch {
    return null;
  }
}

export async function detectShell(): Promise<ShellInfo> {
  for (const candidate of shellCandidates) {
    const path = await findShellPath(candidate.name);
    if (path) {
      const version = await getShellVersion(path, candidate);
      if (version !== null) {
        return {
          name: candidate.name,
          path,
          version,
          priority: candidate.priority,
        };
      }
    }
  }

  throw new Error('No suitable shell found. Tried pwsh, powershell, and cmd.');
}
