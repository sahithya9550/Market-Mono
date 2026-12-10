<div align="center">

# Market Mono

**Read the signal.** A stock research workspace with explainable headline sentiment, historical price context, and an faceless metallic robot guide.

<img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ffe34a?labelColor=171716&logo=javascript">
<img alt="HTML and CSS" src="https://img.shields.io/badge/HTML%20%2B%20CSS-171716">
<img alt="No API keys" src="https://img.shields.io/badge/API%20keys-none-ffe34a?labelColor=171716">

[Open live demo](https://sahithya-market-mono.onrender.com/) · [Try the workflow](#try-the-workflow) · [Architecture](#architecture) · [Quick start](#quick-start)

</div>

![Market Mono dashboard showing the price chart, headline evidence, and the faceless metallic robot guide](docs/demo.webp)

Visual inspiration: [Aceternity UI](https://ui.aceternity.com/) for the spotlight, card grid, and border treatments. The styles are implemented in this project’s own CSS.

## Try the workflow

Drag the 3D scene to orbit, or use the arrow keys. Switch between price and sentiment, zoom in or out, and select a pillar or use the Inspect menu. Price mode samples up to 14 closes in the current window, with heights relative to that sample. Sentiment mode shows the first 12 unique headlines and exposes each score and label. The detailed chart and headline list show the full inputs.

1. Select a fictional company to explore the sample headlines and 60 historical closes.
2. Click **Explain sentiment** or **Find contrary evidence** to see the phrases behind the score.
3. Paste your own headlines, one per line. Import prices using a CSV with `Date,Close` columns and dates in YYYY-MM-DD format.
4. Choose a chart window and click **Download report** to export the analysis.

Sample companies, headlines, and prices are fictional. The dashboard processes inputs in your browser without accounts, API keys, or external requests.

## Architecture

```mermaid
flowchart TD
    A["Headlines"] --> B["Match phrases and deduplicate"]
    C["Price CSV"] --> D["Validate dates and calculate returns"]
    B --> E["Dashboard and robot explanations"]
    D --> E
    E --> F["Download research report"]
```

## Quick start

Download [index.html](./index.html) and open it directly in your browser. If you prefer a local server, run this from the repository root.

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. Run `node --test` to verify the analysis functions. Run `node build.mjs` to regenerate the standalone HTML after changes to the engine or page template.

## Method

The finance-specific rules are original. The scorer finds and displays matching phrases, suppresses common forms of negation, deduplicates exact and punctuation-only headline variants, and flags opposing signals within a headline as mixed. Each headline is clipped to ±5 points. The index divides the sum by five times the total unique headline count and scales the result to ±100. The coverage count makes abstentions visible. The index is a descriptive text score. It is neither a calibrated probability nor a price forecast.

Price return uses the first and last closing prices from the selected window. Drawdown is the maximum peak-to-trough decline over the same window. Text sentiment and prices can cover different dates because pasted headlines do not carry timestamps.

The original implementation was informed by [FinBERT](https://arxiv.org/abs/1908.10063) and [Loughran & McDonald](https://doi.org/10.1111/j.1540-6261.2010.01625.x). It uses neither model weights nor their dictionaries. No external dataset benchmark has been run.

## Publish on GitHub Pages

Place the project files at the root of a public GitHub repository. In Settings → Pages, choose Deploy from a branch, then select the default branch and the root folder. The standalone page requires no build step or secrets.

## Deploy on self-hosted Coolify

Create a **Public Repository** resource and enter `https://github.com/sahithya9550/Market-Mono`. Choose `main`, the **Static** build pack, and base directory `/`. Use the default Nginx configuration and port `80` if Coolify asks for a port. Set the application domain and deploy. The repository already contains the finished `index.html`. No build command, environment variables, or API keys are required.

[Coolify static deployment documentation](https://coolify.io/docs/applications/builds/static)
