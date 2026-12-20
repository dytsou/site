import path from 'node:path';
import process from 'node:process';

export const SITE_URL = 'https://dy.tsou.me';

export const publicDir = path.join(process.cwd(), 'public');
export const skillsDir = path.join(publicDir, '.well-known/agent-skills');
export const siteRoutesPath = path.join(
  process.cwd(),
  'src/data/site-routes.json'
);
export const packagePath = path.join(process.cwd(), 'package.json');
