import kleur from 'kleur';

export const colors = {
  prompt: kleur.blue,
  promptSymbol: kleur.green,
  error: kleur.red,
  success: kleur.green,
  warning: kleur.yellow,
  info: kleur.cyan,
  aiCommand: kleur.yellow,
  aiExplanation: kleur.cyan,
  muted: kleur.gray,
  highlight: kleur.bold,
  version: kleur.magenta,
  welcome: kleur.green().bold,
  question: kleur.cyan,
  defaultOption: kleur.green().bold,
};

export function colorEnabled(): boolean {
  return kleur.enabled;
}
