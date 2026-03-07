import { Worker } from 'node:worker_threads';
import { readFile } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const __dirname = dirname(fileURLToPath(import.meta.url));

const main = async () => {
  const dataPath = resolve('data.json');

  try {
    const content = await readFile(dataPath, 'utf-8');
    const numbers = JSON.parse(content);

    const numCores = os.cpus().length;

    const chunkSize = Math.ceil(numbers.length / numCores);
    const chunks = [];
    for (let i = 0; i < numCores; i++) {
      chunks.push(numbers.slice(i * chunkSize, (i + 1) * chunkSize));
    }

    const workerPromises = chunks.map((chunk) => {
      return new Promise((resolve, reject) => {
        const worker = new Worker(join(__dirname, 'worker.js'));

        worker.on('message', (sortedChunk) => resolve(sortedChunk));
        worker.on('error', (err) => reject(err));
        worker.on('exit', (code) => {
          if (code !== 0) reject(new Error(`Worker stopped with exit code ${code}`));
        });

        worker.postMessage(chunk);
      });
    });

    const sortedChunks = await Promise.all(workerPromises);

    const mergeSorted = (arrays) => {
      let result = [];

      for (const arr of arrays) {
        result = mergeTwoArrays(result, arr);
      }
      return result;
    };

    const mergeTwoArrays = (arr1, arr2) => {
      const merged = [];
      let i = 0, j = 0;
      while (i < arr1.length && j < arr2.length) {
        if (arr1[i] < arr2[j]) {
          merged.push(arr1[i++]);
        } else {
          merged.push(arr2[j++]);
        }
      }
      return [...merged, ...arr1.slice(i), ...arr2.slice(j)];
    };

    const finalSorted = mergeSorted(sortedChunks);

    console.log(finalSorted);

  } catch (error) {
    throw new Error('FS operation failed');
  }
};

await main();
