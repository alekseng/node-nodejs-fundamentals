import { createReadStream, createWriteStream } from 'node:fs';
import { readdir, mkdir, access } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { createBrotliCompress } from 'node:zlib';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';

const compressDir = async () => {
  const toCompressDir = resolve('workspace', 'toCompress');
  const compressedDir = resolve('workspace', 'compressed');
  const outputFile = join(compressedDir, 'archive.br');

  try {
    try {
      await access(toCompressDir);
    } catch {
      throw new Error('FS operation failed');
    }

    await mkdir(compressedDir, { recursive: true });

    const getAllFiles = async (dir) => {
      let results = [];
      const list = await readdir(dir, { withFileTypes: true });
      for (const file of list) {
        const fullPath = join(dir, file.name);
        if (file.isDirectory()) {
          results = results.concat(await getAllFiles(fullPath));
        } else {
          results.push(fullPath);
        }
      }
      return results;
    };

    const files = await getAllFiles(toCompressDir);

    const sourceStream = new Readable({
      async read() {
        for (const filePath of files) {
          const relPath = relative(toCompressDir, filePath).split('\\').join('/');
          const content = await new Promise((resolve, reject) => {
            const chunks = [];
            createReadStream(filePath)
              .on('data', chunk => chunks.push(chunk))
              .on('error', reject)
              .on('end', () => resolve(Buffer.concat(chunks)));
          });

          const pathBuf = Buffer.from(relPath);
          const pathLenBuf = Buffer.alloc(4);
          pathLenBuf.writeUInt32BE(pathBuf.length);

          const contentLenBuf = Buffer.alloc(8);
          contentLenBuf.writeBigUInt64BE(BigInt(content.length));

          this.push(pathLenBuf);
          this.push(pathBuf);
          this.push(contentLenBuf);
          this.push(content);
        }
        this.push(null);
      }
    });

    const brotli = createBrotliCompress();
    const destination = createWriteStream(outputFile);

    await pipeline(sourceStream, brotli, destination);

  } catch (error) {
    throw new Error('FS operation failed');
  }
};

await compressDir();
