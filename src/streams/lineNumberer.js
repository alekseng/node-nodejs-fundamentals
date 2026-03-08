import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const lineNumberer = async () => {
  let lineNumber = 1;
  let remaining = '';

  const transformStream = new Transform({
    transform(chunk, encoding, callback) {
      const content = remaining + chunk.toString();
      const lines = content.split(/\r?\n|\\n/);

      remaining = lines.pop();

      for (const line of lines) {
        this.push(`${lineNumber} | ${line}\n`);
        lineNumber++;
      }
      callback();
    },
    flush(callback) {
      if (remaining) {
        this.push(`${lineNumber} | ${remaining}\n`);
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

await lineNumberer();
