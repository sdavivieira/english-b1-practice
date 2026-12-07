import { validateBank } from '../schema';

const modules = import.meta.glob('./unit*.json', {
  eager: true,
  import: 'default',
});
const ordered = Object.entries(modules)
  .sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))
  .map(([, value]) => value);
export const tests = validateBank(ordered);
