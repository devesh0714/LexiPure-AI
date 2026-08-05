import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootEnvPath = path.resolve(__dirname, '../../.env');
const serverEnvPath = path.resolve(__dirname, '../.env');

dotenv.config({ path: rootEnvPath });
dotenv.config({ path: serverEnvPath, override: true });

const { default: app } = await import('./app.js');

const PORT = process.env.PORT || 5057;

app.listen(PORT, () => {
  console.log(`AI plagiarism checker API running on http://localhost:${PORT}`);
});
