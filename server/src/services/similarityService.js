import { createShingles, splitIntoSentences, tokenize } from '../utils/textUtils.js';

function termFrequency(tokens) {
  return tokens.reduce((map, token) => {
    map.set(token, (map.get(token) || 0) + 1);
    return map;
  }, new Map());
}

function cosineSimilarity(aTokens, bTokens) {
  const aFrequency = termFrequency(aTokens);
  const bFrequency = termFrequency(bTokens);
  const vocabulary = new Set([...aFrequency.keys(), ...bFrequency.keys()]);
  let dotProduct = 0;
  let aMagnitude = 0;
  let bMagnitude = 0;

  vocabulary.forEach((token) => {
    const aValue = aFrequency.get(token) || 0;
    const bValue = bFrequency.get(token) || 0;
    dotProduct += aValue * bValue;
    aMagnitude += aValue * aValue;
    bMagnitude += bValue * bValue;
  });

  if (!aMagnitude || !bMagnitude) {
    return 0;
  }

  return dotProduct / (Math.sqrt(aMagnitude) * Math.sqrt(bMagnitude));
}

function jaccardSimilarity(aItems, bItems) {
  const aSet = new Set(aItems);
  const bSet = new Set(bItems);
  const intersection = [...aSet].filter((item) => bSet.has(item));
  const union = new Set([...aSet, ...bSet]);

  if (!union.size) {
    return 0;
  }

  return intersection.length / union.size;
}

function getDuplicatedSentences(inputText, documents) {
  const candidateSentences = splitIntoSentences(inputText);

  return candidateSentences
    .map((sentence, index) => {
      const sentenceTokens = tokenize(sentence);
      const sentenceShingles = createShingles(sentenceTokens, 4);

      if (sentenceTokens.length < 5) {
        return null;
      }

      let bestMatch = {
        score: 0,
        sourceId: null,
        sourceTitle: null
      };

      documents.forEach((document) => {
        const documentTokens = tokenize(document.content);
        const documentShingles = createShingles(documentTokens, 4);
        const shingleScore = jaccardSimilarity(sentenceShingles, documentShingles);
        const cosineScore = cosineSimilarity(sentenceTokens, documentTokens);
        const score = Math.max(shingleScore, cosineScore * 0.8);

        if (score > bestMatch.score) {
          bestMatch = {
            score,
            sourceId: document.id,
            sourceTitle: document.title
          };
        }
      });

      if (bestMatch.score < 0.48) {
        return null;
      }

      return {
        id: `${index}-${bestMatch.sourceId}`,
        sentence,
        similarity: Number((bestMatch.score * 100).toFixed(1)),
        sourceId: bestMatch.sourceId,
        sourceTitle: bestMatch.sourceTitle
      };
    })
    .filter(Boolean);
}

export function analyzeSimilarity(inputText, documents) {
  const inputTokens = tokenize(inputText);
  const inputShingles = createShingles(inputTokens, 5);

  const sources = documents
    .map((document) => {
      const documentTokens = tokenize(document.content);
      const documentShingles = createShingles(documentTokens, 5);
      const cosine = cosineSimilarity(inputTokens, documentTokens);
      const jaccard = jaccardSimilarity(inputShingles, documentShingles);

      // The combined score rewards both shared wording and repeated word patterns.
      const combinedScore = Math.max(cosine * 0.7 + jaccard * 0.3, jaccard);

      return {
        id: document.id,
        title: document.title,
        type: document.type,
        url: document.url,
        cosine: Number((cosine * 100).toFixed(1)),
        jaccard: Number((jaccard * 100).toFixed(1)),
        score: Number((combinedScore * 100).toFixed(1))
      };
    })
    .sort((a, b) => b.score - a.score);

  const duplicatedSentences = getDuplicatedSentences(inputText, documents);
  const highestSourceScore = sources[0]?.score || 0;
  const highlightedCoverage = duplicatedSentences.reduce((total, item) => {
    return total + tokenize(item.sentence).length;
  }, 0);
  const coverageScore = inputTokens.length ? (highlightedCoverage / inputTokens.length) * 100 : 0;
  const similarityPercentage = Math.min(100, Number(Math.max(highestSourceScore, coverageScore).toFixed(1)));

  return {
    similarityPercentage,
    riskLevel: similarityPercentage >= 70 ? 'High' : similarityPercentage >= 35 ? 'Medium' : 'Low',
    duplicatedSentences,
    sources
  };
}
