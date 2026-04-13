export function normalizeText(text = '') {
  return text
    .toLowerCase()
    .replace(/[^\w\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(text = '') {
  return normalizeText(text)
    .split(' ')
    .filter((token) => token.length > 1);
}

export function splitIntoSentences(text = '') {
  return text
    .replace(/\s+/g, ' ')
    .match(/[^.!?]+[.!?]*/g)
    ?.map((sentence) => sentence.trim())
    .filter(Boolean) || [];
}

export function createShingles(tokens, size = 5) {
  if (tokens.length < size) {
    return tokens.length ? [tokens.join(' ')] : [];
  }

  const shingles = [];
  for (let index = 0; index <= tokens.length - size; index += 1) {
    shingles.push(tokens.slice(index, index + size).join(' '));
  }
  return shingles;
}
