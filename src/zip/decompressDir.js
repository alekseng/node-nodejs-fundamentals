import { createReadStream } from 'node:fs';
import { mkdir, access, writeFile } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { createBrotliDecompress } from 'node:zlib';

const decompressDir = async () => {
  const compressedDir = resolve('workspace', 'compressed');
  const archiveFile = join(compressedDir, 'archive.br');
  const decompressedDir = resolve('workspace', 'decompressed');

  try {
    try {
      await access(archiveFile);
    } catch {
      throw new Error('FS operation failed');
    }

    await mkdir(decompressedDir, { recursive: true });

    const decompressor = createBrotliDecompress();
    const source = createReadStream(archiveFile);

    const decompressedBuffer = await new Promise((resolve, reject) => {
      const chunks = [];
      source.pipe(decompressor)
        .on('data', chunk => chunks.push(chunk))
        .on('error', reject)
        .on('end', () => resolve(Buffer.concat(chunks)));
    });

    let offset = 0;
    while (offset < decompressedBuffer.length) {
      const pathLen = decompressedBuffer.readUInt32BE(offset);
      offset += 4;

      const relPath = decompressedBuffer.slice(offset, offset + pathLen).toString();
      offset += pathLen;

      const contentLen = Number(decompressedBuffer.readBigUInt64BE(offset));
      offset += 8;

      const content = decompressedBuffer.slice(offset, offset + contentLen);
      offset += contentLen;

      const targetPath = join(decompressedDir, relPath);
      await mkdir(dirname(targetPath), { recursive: true });
      await writeFile(targetPath, content);
    }

  } catch (error) {
    throw new Error('FS operation failed');
  }
};

await decompressDir();
