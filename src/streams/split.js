import { createReadStream, createWriteStream } from 'node:fs';
import { access } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { resolve } from 'node:path';

const split = async () => {
  const args = process.argv.slice(2);
  const linesIndex = args.indexOf('--lines');
  const maxLines = (linesIndex !== -1 && args[linesIndex + 1]) ? parseInt(args[linesIndex + 1], 10) : 10;

  const sourceFile = resolve('source.txt');

  try {
    try {
      await access(sourceFile);
    } catch {
      throw new Error('FS operation failed');
    }

    const readable = createReadStream(sourceFile);
    const rl = createInterface({
      input: readable,
      crlfDelay: Infinity
    });

    let currentChunk = 1;
    let lineCount = 0;
    let writer = null;

    for await (const line of rl) {
      if (lineCount === 0) {
        if (writer) writer.end();
        writer = createWriteStream(`chunk_${currentChunk}.txt`);
        currentChunk++;
      }

      writer.write(`${line}\n`);
      lineCount++;

      if (lineCount >= maxLines) {
        lineCount = 0;
      }
    }

    if (writer) {
      writer.end();
    }
  } catch (err) {
    throw new Error('FS operation failed');
  }
};

await split();
