import { spawn } from 'node:child_process';

const execCommand = () => {
  const commandLine = process.argv[process.argv.length - 1];

  if (!commandLine || commandLine.includes('execCommand.js')) {
    return;
  }

  const child = spawn(commandLine, {
    shell: true,
    env: process.env,
    stdio: 'inherit'
  });

  child.on('exit', (code) => {
    process.exit(code || 0);
  });

  child.on('error', (err) => {
    throw new Error('FS operation failed');
  });
};

execCommand();
