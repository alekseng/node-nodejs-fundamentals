import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const filter = async () => {
  const args = process.argv.slice(2);
  const patternIndex = args.indexOf('--pattern');
  const pattern = (patternIndex !== -1 && args[patternIndex + 1]) ? args[patternIndex + 1] : '';

  let remaining = '';

  const transformStream = new Transform({
    transform(chunk, encoding, callback) {
      const content = remaining + chunk.toString();
      const lines = content.split(/\r?\n|\\n/);
      
      remaining = lines.pop();

      for (const line of lines) {
        if (!pattern || line.includes(pattern)) {
          this.push(`${line}\n`);
        }
      }
      callback();
    },
    flush(callback) {
      if (remaining) {
        if (!pattern || remaining.includes(pattern)) {
          this.push(`${remaining}\n`);
        }
      }
      callback();
    }
  });

  try {
    await pipeline(process.stdin, transformStream, process.stdout);
  } catch (err) {
    throw new Error('FS operation failed');
  }
};

await filter();
