import { loadEnv } from './src/env.js';
loadEnv();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('');
  console.error('DATABASE_URL is missing.');
  console.error('1. Copy .env.example to .env');
  console.error('2. Put your free Postgres connection string in DATABASE_URL');
  console.error('3. Start again with: npm start');
  console.error('');
  process.exit(1);
}

const { default: app } = await import('./src/app.js');
const port = Number(process.env.PORT || 3000);

app.listen(port, () => {
  console.log(`Portfolio is running: http://localhost:${port}`);
  console.log(`Admin dashboard:      http://localhost:${port}/admin`);
});
