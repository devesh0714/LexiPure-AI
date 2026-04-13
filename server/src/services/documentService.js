import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import pdf from 'pdf-parse';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const sampleDocumentsPath = path.resolve(__dirname, '../data/sampleDocuments.json');
const customDocumentsPath = path.resolve(__dirname, '../data/customDocuments.json');

async function readJsonFile(filePath, fallback) {
  try {
    const rawFile = await fs.readFile(filePath, 'utf8');
    return JSON.parse(rawFile);
  } catch {
    return fallback;
  }
}

export async function getReferenceDocuments() {
  const sampleDocuments = await readJsonFile(sampleDocumentsPath, []);
  const customDocuments = await readJsonFile(customDocumentsPath, []);
  return [...sampleDocuments, ...customDocuments];
}

export async function extractTextFromUpload(file) {
  if (!file) {
    return '';
  }

  if (file.mimetype === 'text/plain') {
    return file.buffer.toString('utf8');
  }

  if (file.mimetype === 'application/pdf') {
    const result = await pdf(file.buffer);
    return result.text;
  }

  const error = new Error('Unsupported file type. Upload a TXT or PDF file.');
  error.statusCode = 400;
  throw error;
}
