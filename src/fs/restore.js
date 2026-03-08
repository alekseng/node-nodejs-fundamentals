import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';

const restore = async () => {
  const snapshotFile = 'snapshot.json';
  const restoreDir = 'workspace_restored';

  try {
    try {
      await access(restoreDir);
      throw new Error('FS operation failed');
    } catch (err) {
      if (err.message === 'FS operation failed') throw err;
    }

    try {
      await access(snapshotFile);
    } catch (err) {
      throw new Error('FS operation failed');
    }

    const content = await readFile(snapshotFile, 'utf-8');
    const snapshotData = JSON.parse(content);

    await mkdir(restoreDir, { recursive: true });

    for (const entry of snapshotData.entries) {
      const targetPath = join(restoreDir, entry.path);

      if (entry.type === 'directory') {
        await mkdir(targetPath, { recursive: true });
      } else if (entry.type === 'file') {
        await mkdir(dirname(targetPath), { recursive: true });
        const fileBuffer = Buffer.from(entry.content, 'base64');
        await writeFile(targetPath, fileBuffer);
      }
    }
  } catch (error) {
    throw new Error('FS operation failed');
  }
};

await restore();
