import { readFile, writeFile } from 'node:fs/promises';

const [template, engine, robot] = await Promise.all([
  readFile('page.html', 'utf8'),
  readFile('engine.mjs', 'utf8'),
  readFile('assets/mono.webp')
]);

const page = template
  .replace('/* ENGINE */', () => engine.replace(/^export /gm, ''))
  .replace('__ROBOT_ASSET__', 'data:image/webp;base64,' + robot.toString('base64'));

await writeFile('index.html', page);
