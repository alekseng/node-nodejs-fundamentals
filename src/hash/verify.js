import { createReadStream } from 'node:fs';
import { readFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';

const verify = async () => {
  const checksumsFile = 'checksums.json';
  const workspacePath = resolve('workspace');

  try {
    try {
      await access(checksumsFile);
    } catch {
      throw new Error('FS operation failed');
    }

    const content = await readFile(checksumsFile, 'utf-8');
    const checksums = JSON.parse(content);

    for (const [filename, expectedHash] of Object.entries(checksums)) {
      const filePath = join(workspacePath, filename);

      try {
        const hash = createHash('sha256');
        const rs = createReadStream(filePath);

        await pipeline(rs, hash);

        const actualHash = hash.digest('hex');

        if (actualHash === expectedHash) {
          console.log(`${filename} — OK`);
        } else {
          console.log(`${filename} — FAIL`);
        }
      } catch (err) {
        console.log(`${filename} — FAIL`);
      }
    }
  } catch (error) {
    if (error.message === 'FS operation failed') {
      throw error;
    }
    throw new Error('FS operation failed');
  }
};

await verify();
