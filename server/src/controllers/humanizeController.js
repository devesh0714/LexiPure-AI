import { humanizeText } from '../services/aiService.js';
import { extractTextFromUpload } from '../services/documentService.js';
import { getTextStats } from '../services/textStatsService.js';

export async function humanize(req, res, next) {
  try {
    const uploadedText = await extractTextFromUpload(req.file);
    const text = `${req.body.text || ''}\n${uploadedText}`.trim();

    if (!text) {
      const error = new Error('Paste text or upload a TXT/PDF file before humanizing.');
      error.statusCode = 400;
      throw error;
    }

    const result = await humanizeText(text);

    res.json({
      ...result,
      stats: getTextStats(result.rewrittenText)
    });
  } catch (error) {
    next(error);
  }
}
