import { readdir, readFile, writeFile, stat, access } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

const snapshot = async () => {
  const workspacePath = resolve('workspace');
  const snapshotFile = 'snapshot.json';

  const getEntries = async (dir, baseDir) => {
    const entries = [];
    const files = await readdir(dir, { withFileTypes: true });

    for (const file of files) {
      const fullPath = join(dir, file.name);
      const relPath = relative(baseDir, fullPath).split('\\').join('/');

      if (file.isDirectory()) {
        entries.push({
          path: relPath,
          type: 'directory',
        });
        const nestedEntries = await getEntries(fullPath, baseDir);
        entries.push(...nestedEntries);
      } else if (file.isFile()) {
        const stats = await stat(fullPath);
        const content = await readFile(fullPath);
        entries.push({
          path: relPath,
          type: 'file',
          size: stats.size,
          content: content.toString('base64'),
        });
      }
    }
    return entries;
  };

  try {
    await access(workspacePath);

    const entries = await getEntries(workspacePath, workspacePath);
    const result = {
      rootPath: workspacePath,
      entries,
    };

    await writeFile(snapshotFile, JSON.stringify(result, null, 2));

  } catch (error) {
    throw new Error('FS operation failed');
  }
};

await snapshot();
