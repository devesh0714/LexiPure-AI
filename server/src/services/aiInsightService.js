import { getTextStats } from './textStatsService.js';

const transitionWords = ['however', 'therefore', 'moreover', 'furthermore', 'overall', 'in conclusion'];
const roboticPhrases = [
  'it is important to note',
  "in today's world",
  'delve into',
  'plays a crucial role',
  'a testament to',
  'seamlessly',
  'utilize'
];

export function generateLocalAiInsights(text = '', similarityPercentage = 0) {
  const stats = getTextStats(text);
  const lowerText = text.toLowerCase();
  const repeatedTransitions = transitionWords.filter((word) => lowerText.includes(word));
  const roboticMatches = roboticPhrases.filter((phrase) => lowerText.includes(phrase));
  const longSentenceSignal = stats.averageSentenceLength > 24;
  const lowDiversitySignal = stats.lexicalDiversity > 0 && stats.lexicalDiversity < 45;
  const veryEvenSentenceSignal =
    stats.sentenceCount >= 4 && stats.averageSentenceLength >= 14 && stats.averageSentenceLength <= 22;

  const reasons = [];

  if (roboticMatches.length) {
    reasons.push(`It uses stock phrases such as "${roboticMatches.slice(0, 2).join('", "')}".`);
  }

  if (repeatedTransitions.length >= 2) {
    reasons.push('The transitions feel formulaic and over-signposted.');
  }

  if (longSentenceSignal) {
    reasons.push('Several sentences are long and evenly structured, which can read as machine-generated.');
  }

  if (veryEvenSentenceSignal) {
    reasons.push('Sentence rhythm is quite uniform, with few short or conversational breaks.');
  }

  if (lowDiversitySignal) {
    reasons.push('Vocabulary repeats more often than expected for the text length.');
  }

  if (similarityPercentage >= 35) {
    reasons.push('Some passages closely resemble known reference material.');
  }

  if (!reasons.length) {
    reasons.push('The text does not strongly match common AI-writing signals, but it could still be improved for voice and specificity.');
  }

  const suggestions = [
    'Vary sentence length by mixing short, direct lines with longer explanatory ones.',
    'Replace generic claims with concrete examples, named details, or lived context.',
    'Remove stock academic phrases and choose simpler verbs where possible.',
    similarityPercentage >= 35
      ? 'Rewrite the highlighted passages in your own structure and cite the original source if needed.'
      : 'Keep your strongest original phrasing and only polish sections that feel repetitive.'
  ];

  return {
    aiGeneratedLikelihood: Math.min(
      97,
      Math.max(
        8,
        Math.round(
          (roboticMatches.length * 12) +
            (repeatedTransitions.length * 6) +
            (longSentenceSignal ? 14 : 0) +
            (lowDiversitySignal ? 10 : 0) +
            (veryEvenSentenceSignal ? 8 : 0) +
            (similarityPercentage * 0.2)
        )
      )
    ),
    reasons,
    suggestions
  };
}
