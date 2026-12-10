# Market Mono

A browser-based stock research workspace with an animated guide, explainable headline sentiment, and historical price context. Open `index.html` directly or serve it as a static GitHub Pages site.

## Use it

1. Pick a fictional ticker to explore sample data.
2. Replace the sample headlines with your own text, one headline per line. Use headlines you have permission to use.
3. Import a historical price CSV containing `Date,Close`. Dates use YYYY-MM-DD.
4. Ask the guide about sentiment, contrary evidence, or historical risk. Download the evidence and results as a Markdown report.

The app uses no API keys, accounts, external requests, or paid models. Inputs are processed in the browser. Sample prices and headlines are fictional. The guide explains the computed results through built-in response templates.

## Method

The finance-specific rules are original. The scorer finds and displays matching phrases, suppresses common forms of negation, deduplicates exact and punctuation-only headline variants, and flags opposing signals within a headline as mixed. Each headline is clipped to ±5 points. The index divides the sum by five times the total unique headline count and scales the result to ±100. The coverage count makes abstentions visible. The index is a descriptive text score. It is neither a calibrated probability nor a price forecast.

Price return uses the first and last closing prices from the selected window. Drawdown is the maximum peak-to-trough decline over the same window. Text sentiment and prices can cover different dates because pasted headlines do not carry timestamps.

The original implementation was informed by [FinBERT](https://arxiv.org/abs/1908.10063) and [Loughran & McDonald](https://doi.org/10.1111/j.1540-6261.2010.01625.x). It uses neither model weights nor their dictionaries. No external dataset benchmark has been run.

## Development

Run `node --test` to check the analysis engine. Run `node build.mjs` after changing the engine or page template to refresh the standalone HTML.

## Publish on GitHub Pages

Place the project files at the root of a public GitHub repository. In Settings → Pages, choose Deploy from a branch, then select the default branch and the root folder. The standalone page requires no build step or secrets.
