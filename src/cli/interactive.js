import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const interactive = async () => {
  const rl = readline.createInterface({ input, output });

  const handleExit = () => {
    output.write('Goodbye!\n');
    rl.close();
    process.exit(0);
  };

  rl.on('SIGINT', handleExit);

  while (true) {
    try {
      const inputLine = await rl.question('> ');
      const cmd = inputLine.trim().toLowerCase();

      if (cmd === 'exit') {
        handleExit();
      } else if (cmd === 'uptime') {
        console.log(`Uptime: ${process.uptime().toFixed(2)}s`);
      } else if (cmd === 'cwd') {
        console.log(process.cwd());
      } else if (cmd === 'date') {
        console.log(new Date().toISOString());
      } else if (cmd !== '') {
        console.log('Unknown command');
      }
    } catch (e) {
      handleExit();
      break;
    }
  }
};

await interactive();
