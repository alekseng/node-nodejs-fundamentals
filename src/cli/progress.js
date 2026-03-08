import { stdout } from 'node:process';

const progress = () => {
  const args = process.argv.slice(2);
  const getArg = (name, def) => {
    const idx = args.indexOf(name);
    return (idx !== -1 && args[idx + 1]) ? args[idx + 1] : def;
  };

  const duration = parseInt(getArg('--duration', '5000'), 10);
  const interval = parseInt(getArg('--interval', '100'), 10);
  const barLength = parseInt(getArg('--length', '30'), 10);
  const hexColor = getArg('--color', null);

  const isValidHex = hexColor && /^#[0-9A-Fa-f]{6}$/.test(hexColor);
  let colorPrefix = '';
  const colorReset = '\x1b[0m';

  if (isValidHex) {
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    colorPrefix = `\x1b[38;2;${r};${g};${b}m`;
  }

  const startTime = Date.now();

  const timer = setInterval(() => {
    const elapsed = Date.now() - startTime;
    let percent = Math.min(Math.floor((elapsed / duration) * 100), 100);

    const filledCount = Math.floor((percent / 100) * barLength);
    const emptyCount = barLength - filledCount;

    const filledPart = '█'.repeat(filledCount);
    const emptyPart = ' '.repeat(emptyCount);

    const coloredFilledPart = colorPrefix ? `${colorPrefix}${filledPart}${colorReset}` : filledPart;
    const bar = `[${coloredFilledPart}${emptyPart}] ${percent}%`;

    stdout.write(`\r${bar}`);

    if (percent >= 100) {
      clearInterval(timer);
      stdout.write('\nDone!\n');
    }
  }, interval);
};

progress();
