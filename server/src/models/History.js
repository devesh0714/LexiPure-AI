import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const historyPath = path.resolve(__dirname, '../data/history.json');

async function readHistory() {
  try {
    const rawHistory = await fs.readFile(historyPath, 'utf8');
    return JSON.parse(rawHistory);
  } catch {
    return [];
  }
}

async function writeHistory(history) {
  await fs.mkdir(path.dirname(historyPath), { recursive: true });
  await fs.writeFile(historyPath, JSON.stringify(history, null, 2));
}

export async function addHistoryEntry(entry) {
  const history = await readHistory();
  const nextHistory = [
    {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      ...entry
    },
    ...history
  ].slice(0, 20);

  await writeHistory(nextHistory);
  return nextHistory[0];
}

export async function listHistory() {
  return readHistory();
}
