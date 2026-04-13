import { getReferenceDocuments } from '../services/documentService.js';

export async function listDocuments() {
  return getReferenceDocuments();
}
