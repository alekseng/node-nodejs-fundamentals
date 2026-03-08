import { readdir, readFile, writeFile, access } from 'node:fs/promises';
import { join, resolve, extname } from 'node:path';

const merge = async () => {
  const partsDir = resolve('workspace', 'parts');
  const outputFile = resolve('workspace', 'merged.txt');

  const args = process.argv.slice(2);
  const filesIndex = args.indexOf('--files');
  let filesToMerge = [];

  try {
    try {
      await access(partsDir);
    } catch (err) {
      throw new Error('FS operation failed');
    }

    if (filesIndex !== -1 && args[filesIndex + 1]) {
      filesToMerge = args[filesIndex + 1].split(',').map(f => f.trim());
    } else {
      const allFiles = await readdir(partsDir);
      filesToMerge = allFiles
        .filter(file => extname(file).toLowerCase() === '.txt')
        .sort();

      if (filesToMerge.length === 0) {
        throw new Error('FS operation failed');
      }
    }

    let combinedContent = '';

    for (const fileName of filesToMerge) {
      const filePath = join(partsDir, fileName);
      try {
        let content = await readFile(filePath, 'utf-8');
        if (content.charCodeAt(0) === 0xFEFF) {
          content = content.slice(1);
        }
        combinedContent += content + (content.endsWith('\n') ? '' : '\n');
      } catch (err) {
        throw new Error('FS operation failed');
      }
    }

    await writeFile(outputFile, combinedContent);
  } catch (error) {
    throw new Error('FS operation failed');
  }
};

await merge();
