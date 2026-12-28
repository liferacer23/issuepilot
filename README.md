# IssuePilot

Suggest support teams for incoming tickets using labeled examples. Review the closest example, override the suggested team and export assignments for a human to check.

[Live demo](https://issuepilot-iota.vercel.app)

## Run with Docker

From the repository root, run

```sh
docker build -t issuepilot .
docker run --rm -p 127.0.0.1:3212:80 issuepilot
```

Open [http://127.0.0.1:3212](http://127.0.0.1:3212). The build verifies the browser runtime packages before Nginx serves the site. The browser downloads the model on first use.

## Run locally

Use Node.js 22 or later and npm. Run `npm ci`, then `npm run build`. Serve the output with `python3 -m http.server 8000 --directory dist` and open http://localhost:8000. The sample data is ready to try. Import a plain text file with one ticket per line or paste text directly. Export results as JSON.

## Model and limitations

The build copies the browser bundles of Transformers.js 4.3.2 and ONNX Runtime Web from checksum-verified npm archives. The first analysis downloads the quantized [MiniLM model](https://huggingface.co/Xenova/all-MiniLM-L6-v2) and tokenizer from Hugging Face. Inference happens in a Web Worker with WebAssembly. Text is not sent to an inference service.

The model produces normalized sentence embeddings. The classifier ranks the closest example per team. It asks for review below 0.35 similarity or when the first two teams are within 0.07. These are heuristics, not calibrated probabilities. Inputs are limited to 24 tickets of up to 700 characters each. The model works best with short English text.

Run `npm test` for the ranking checks.
