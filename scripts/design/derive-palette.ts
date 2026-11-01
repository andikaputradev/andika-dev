import { derivePrimitives } from '../../src/lib/design/palette';

const lines = Object.entries(derivePrimitives()).map(([name, value]) => `  --${name}: ${value};`);
process.stdout.write(`${lines.join('\n')}\n`);
