export class Spinner {
  private text: string;
  private intervalId: NodeJS.Timeout | null = null;
  private frames: string[];
  private currentFrame: number = 0;
  private stream: NodeJS.WriteStream;

  constructor(text: string = '处理中...') {
    this.text = text;
    this.frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
    this.stream = process.stdout;
  }

  start(): void {
    if (this.intervalId) {
      return;
    }
    this.render();
    this.intervalId = setInterval(() => {
      this.currentFrame = (this.currentFrame + 1) % this.frames.length;
      this.render();
    }, 80);
  }

  private render(): void {
    if (!this.stream.isTTY) {
      if (this.currentFrame === 0) {
        this.stream.write(`${this.text}\n`);
      }
      return;
    }
    const frame = this.frames[this.currentFrame];
    this.stream.write(`\r${frame} ${this.text}`);
  }

  stop(success?: boolean, message?: string): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.stream.isTTY) {
      this.stream.write('\r');
      if (success !== undefined) {
        const symbol = success ? '✓' : '✗';
        const finalMessage = message || this.text;
        this.stream.write(`${symbol} ${finalMessage}\n`);
      } else {
        this.stream.write(' '.repeat(this.text.length + 2) + '\r');
      }
    }
  }

  succeed(message?: string): void {
    this.stop(true, message);
  }

  fail(message?: string): void {
    this.stop(false, message);
  }

  updateText(text: string): void {
    this.text = text;
  }
}
