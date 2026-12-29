import './src/env.js' ; // not enough; loadEnv manually
import fs from 'node:fs';
// load env
const text = fs.readFileSync('.env','utf8');
for (const line of text.split(/\r?\n/)) {
  const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
  if (m) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g,'');
}
import('./src/db.js').then(async m => {
  console.log('imported db');
  // run schema
  const { SCHEMA } = await import('./src/db.js').catch(()=>({}));
  console.log('schema exported?', !!SCHEMA);
}).catch(e=>{console.error(e); process.exit(1);});