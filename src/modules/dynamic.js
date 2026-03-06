import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const dynamic = async () => {
  const pluginName = process.argv[2];

  if (!pluginName) {
    console.error('Plugin name is required');
    process.exit(1);
  }

  const pluginsDir = resolve('src', 'modules', 'plugins');
  const pluginFileName = `${pluginName}.js`;
  const pluginPath = join(pluginsDir, pluginFileName);

  try {
    const pluginUrl = pathToFileURL(pluginPath).href;

    const module = await import(pluginUrl);

    if (module && typeof module.run === 'function') {
      const result = module.run();
      console.log(result);
    } else {
      console.log('Plugin does not export run() function');
    }
  } catch (error) {
    console.log('Plugin not found');
    process.exit(1);
  }
};

await dynamic();
