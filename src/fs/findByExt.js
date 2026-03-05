import { readdir, access } from 'node:fs/promises';
import { resolve, extname, relative } from 'node:path';

const findByExt = async () => {
  const args = process.argv.slice(2);
  const extArgIndex = args.indexOf('--ext');
  let targetExt = '.txt';

  if (extArgIndex !== -1 && args[extArgIndex + 1]) {
    targetExt = args[extArgIndex + 1];
    if (!targetExt.startsWith('.')) {
      targetExt = '.' + targetExt;
    }
  }

  const workspacePath = resolve('workspace');

  const scanDir = async (dir) => {
    const files = await readdir(dir, { withFileTypes: true });
    let results = [];

    for (const file of files) {
      const fullPath = resolve(dir, file.name);

      if (file.isDirectory()) {
        const nestedFiles = await scanDir(fullPath);
        results = results.concat(nestedFiles);
      } else if (file.isFile()) {
        if (extname(file.name) === targetExt) {
          const relPath = relative(workspacePath, fullPath).split('\\').join('/');
          results.push(relPath);
        }
      }
    }
    return results;
  };

  try {
    await access(workspacePath);

    const foundFiles = await scanDir(workspacePath);

    foundFiles.sort().forEach(file => console.log(file));
  } catch (error) {
    throw new Error('FS operation failed');
  }
};

await findByExt();
