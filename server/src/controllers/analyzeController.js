import { listDocuments } from '../models/Document.js';
import { addHistoryEntry } from '../models/History.js';
import { generateAiInsights } from '../services/aiService.js';
import { extractTextFromUpload } from '../services/documentService.js';
import { getRewardForAction } from '../services/rewardService.js';
import { analyzeSimilarity } from '../services/similarityService.js';
import { getTextStats } from '../services/textStatsService.js';

export async function analyzeText(req, res, next) {
  try {
    const uploadedText = await extractTextFromUpload(req.file);
    const text = `${req.body.text || ''}\n${uploadedText}`.trim();

    if (!text) {
      const error = new Error('Paste text or upload a TXT/PDF file before analyzing.');
      error.statusCode = 400;
      throw error;
    }

    const documents = await listDocuments();
    const stats = getTextStats(text);
    const plagiarism = analyzeSimilarity(text, documents);
    const insights = await generateAiInsights(text, plagiarism.similarityPercentage);
    const reward = getRewardForAction('analyze');
    const historyEntry = await addHistoryEntry({
      textPreview: text.slice(0, 180),
      wordCount: stats.wordCount,
      similarityPercentage: plagiarism.similarityPercentage,
      riskLevel: plagiarism.riskLevel,
      reward
    });

    res.json({
      text,
      stats,
      plagiarism,
      insights,
      historyEntry,
      reward
    });
  } catch (error) {
    next(error);
  }
}
