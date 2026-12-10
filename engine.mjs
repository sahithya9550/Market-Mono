const signals = [
  [/\b(?:beats? (?:analyst |earnings )?(?:estimates|expectations)|above consensus|tops? forecasts)\b/gi, 3, 'Results above expectations'],
  [/\b(?:miss(?:es|ed)? (?:analyst |earnings )?(?:estimates|expectations)|below consensus)\b/gi, -3, 'Results below expectations'],
  [/\b(?:rais(?:e[sd]?|ing)|boost(?:s|ed)?) (?:its |full-year )?(?:guidance|outlook|forecast)\b/gi, 3, 'Higher outlook'],
  [/\b(?:cut(?:s)?|lower(?:s|ed)?) (?:its |full-year )?(?:guidance|outlook|forecast)\b/gi, -3, 'Lower outlook'],
  [/\b(?:revenue|profit|sales|margin|earnings|demand) (?:grew|rose|rises|increased|expanded|accelerated|rebounded)\b/gi, 2, 'Stronger fundamentals'],
  [/\b(?:revenue|profit|sales|margin|earnings|demand) (?:fell|falls|declined|dropped|contracted|slowed|weakened)\b/gi, -2, 'Weaker fundamentals'],
  [/\b(?:share buyback|buyback authorization|dividend increase|credit upgrade|debt repayment)\b/gi, 2, 'Capital or credit improvement'],
  [/\b(?:dividend cut|credit downgrade|accounting probe|liquidity shortfall|default risk|product recall|impairment charge)\b/gi, -2, 'Capital, credit, or operating risk'],
  [/\b(?:record revenue|record profit|secured a contract|won a contract)\b/gi, 2, 'Positive operating event'],
  [/\b(?:layoffs|job cuts|regulatory investigation|production halt)\b/gi, -1, 'Operating pressure']
];

export function classify(text) {
  const matches = signals.flatMap(([expression, weight, reason]) =>
    Array.from(text.matchAll(expression), match => {
      const preceding = text.slice(0, match.index).split(/[.!?;:,]|\b(?:but|while|however)\b/i).at(-1);
      if (/\b(?:not|never|no|denied|denies|without|failed to)\b(?:\W+\w+){0,3}\W*$/i.test(preceding)) return null;
      return { phrase: match[0], weight, reason };
    }).filter(Boolean));
  const evidence = [...new Map(matches.map(match => [match.reason, match])).values()];
  const positive = evidence.some(match => match.weight > 0);
  const negative = evidence.some(match => match.weight < 0);
  const score = Math.max(-5, Math.min(5, evidence.reduce((total, match) => total + match.weight, 0)));
  return { text, evidence, score, label: positive && negative ? 'Mixed' : positive ? 'Positive' : negative ? 'Negative' : 'Unclear' };
}

export function analyze(headlines) {
  const unique = new Map();
  for (const headline of headlines) {
    const clean = headline.trim();
    const key = clean.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    if (key && !unique.has(key)) unique.set(key, clean);
  }
  const rows = [...unique.values()].map(classify);
  const counts = { Positive: 0, Negative: 0, Mixed: 0, Unclear: 0 };
  rows.forEach(row => counts[row.label]++);
  const covered = rows.length - counts.Unclear;
  const index = rows.length ? Math.round(rows.reduce((sum, row) => sum + row.score, 0) / (5 * rows.length) * 100) : 0;
  return { rows, counts, covered, index, duplicates: headlines.filter(line => line.trim()).length - rows.length };
}

export function parsePrices(csv) {
  const [header, ...lines] = csv.trim().replace(/^\uFEFF/, '').split(/\r?\n/);
  const columns = header.toLowerCase().split(',').map(word => word.trim().replace(/^"|"$/g, ''));
  const dateIndex = columns.indexOf('date');
  const closeIndex = columns.indexOf('close');
  if (dateIndex < 0 || closeIndex < 0) throw Error('The CSV needs Date and Close columns.');
  const rows = lines.filter(line => line.trim()).map(line => {
    const cells = line.split(',').map(cell => cell.trim().replace(/^"|"$/g, ''));
    const date = cells[dateIndex];
    const close = Number(cells[closeIndex]);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '') || !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date || !Number.isFinite(close) || close <= 0) {
      throw Error('Use valid YYYY-MM-DD dates and positive closing prices.');
    }
    return { date, close };
  }).sort((first, second) => first.date.localeCompare(second.date));
  if (rows.length < 2 || new Set(rows.map(row => row.date)).size !== rows.length) {
    throw Error('Provide at least two rows with unique trading dates.');
  }
  return rows;
}

export function priceStats(rows) {
  let peak = rows[0].close;
  let drawdown = 0;
  for (const { close } of rows) {
    peak = Math.max(peak, close);
    drawdown = Math.min(drawdown, (close / peak - 1) * 100);
  }
  return { change: (rows.at(-1).close / rows[0].close - 1) * 100, drawdown };
}
