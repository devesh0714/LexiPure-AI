import { splitIntoSentences, tokenize } from '../utils/textUtils.js';

export function getTextStats(text = '') {
  const words = tokenize(text);
  const sentences = splitIntoSentences(text);
  const characters = text.length;
  const uniqueWords = new Set(words).size;

  return {
    wordCount: words.length,
    sentenceCount: sentences.length,
    characterCount: characters,
    uniqueWords,
    lexicalDiversity: words.length ? Number(((uniqueWords / words.length) * 100).toFixed(1)) : 0,
    averageSentenceLength: sentences.length ? Number((words.length / sentences.length).toFixed(1)) : 0
  };
}
