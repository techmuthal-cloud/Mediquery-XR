/**
 * server.js
 *
 * MediQuery XR — Demo Backend (Express)
 *
 * - Endpoints:
 *   POST /api/analyze-symptoms        -> analyze text symptoms (mock)
 *   POST /api/analyze-image           -> upload image/video and analyze (mock)
 *   POST /api/transcribe-audio        -> upload audio and transcribe (mock)
 *   POST /api/combine-multimodal      -> combine inputs into triage report (mock)
 *   POST /api/export-report           -> accept report JSON and return downloadable blob (JSON/markdown)
 *
 * README (quick):
 * 1. Install:
 *    npm init -y
 *    npm i express multer cors helmet express-rate-limit crypto body-parser
 *
 * 2. Run:
 *    node server.js
 *
 * 3. Replace mocks:
 *    - Replace functions in `MOCK IMPLEMENTATIONS` area with real API calls to Gemini 3 Pro
 *      or clinical vision / speech services. See comments near each mock.
 *
 * Security:
 * - Do not send PHI or PII to third party services in production without appropriate compliance.
 * - Use server-side secrets (env vars) for keys; never embed keys in client bundles.
 */

const express = require('express');
const multer = require('multer');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 4000;

// Basic middleware
app.use(helmet());
app.use(cors()); // Restrict in production to allowed origins
app.use(bodyParser.json({ limit: '5mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// Rate limiting (basic)
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 120, // 120 requests per IP/minute
});
app.use(limiter);

// Multer config for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB per file
  },
});

////////////////////////////////////////////////////////////////////////////////
// Utilities
////////////////////////////////////////////////////////////////////////////////

/**
 * deterministicHashSeed
 * Create deterministic pseudo-random number from input string
 */
function deterministicHashSeed(input) {
  const hash = crypto.createHash('sha256').update(String(input)).digest('hex');
  // take first 8 hex chars
  const seed = parseInt(hash.slice(0, 8), 16);
  return seed;
}

/**
 * pickTopNFromListDeterministic
 * Choose N items from given list deterministically based on seed
 */
function pickTopNFromListDeterministic(list, n, seed) {
  const pairs = list.map((item, idx) => {
    // simple deterministic score
    const score = (seed * (idx + 1) + 0x9e3779b1) % 1000;
    return { item, score };
  });
  pairs.sort((a, b) => b.score - a.score);
  return pairs.slice(0, n).map((p, i) => ({
    name: p.item,
    probability: Math.round(100 * (0.6 - i * 0.12 + (p.score % 10) / 100)) // deterministic-ish probabilities
  }));
}

/**
 * simulateLatency
 */
function simulateLatency(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

/**
 * clamp
 */
function clamp(v, a, b) {
  return Math.min(b, Math.max(a, v));
}

////////////////////////////////////////////////////////////////////////////////
// SAMPLE DATA / Controlled lists used in mocks
////////////////////////////////////////////////////////////////////////////////

const SAMPLE_CONDITIONS = [
  'Contact dermatitis',
  'Tinea corporis (ringworm)',
  'Eczema (atopic dermatitis)',
  'Psoriasis',
  'Cellulitis',
  'Allergic reaction',
  'Viral exanthem',
  'Bug bite reaction',
  'Bacterial skin infection',
  'Sunburn',
  'Fracture-related swelling',
  'Muscle strain',
  'Acute bronchitis',
  'Pneumonia (possible)',
  'Asthma exacerbation',
  'Gastroenteritis (viral)',
  'Tendonitis'
];

////////////////////////////////////////////////////////////////////////////////
// MOCK IMPLEMENTATIONS
//
// Replace these with actual calls to Gemini 3 Pro or other vision/speech models.
// Each function is deterministic for same inputs, simulates latency, and returns
// objects matching the API contract the frontend expects.
////////////////////////////////////////////////////////////////////////////////

/**
 * analyzeSymptoms
 * Input: { text, pain, duration, tags, bodyParts, latencyOverride }
 * Returns: triage-like object (non-diagnostic)
 */
async function analyzeSymptoms({ text, pain = 0, duration = '2 days', tags = [], bodyParts = [], latencyOverride }) {
  const seed = deterministicHashSeed(text + JSON.stringify(bodyParts) + JSON.stringify(tags));
  const latency = latencyOverride ?? 700;
  await simulateLatency(latency);

  const topConditions = pickTopNFromListDeterministic(SAMPLE_CONDITIONS, 3, seed);
  const severityScore = clamp(Math.round((pain / 10) * 100 + (seed % 10)), 0, 100);

  const redFlags = [];
  // simple deterministic red flag
  if (severityScore > 75 || tags.includes('breathing difficulty') || text.toLowerCase().includes('shortness of breath')) {
    redFlags.push('Possible respiratory distress — seek urgent care if worsening');
  }
  if (text.toLowerCase().includes('severe chest pain') || text.toLowerCase().includes('unconscious')) {
    redFlags.push('Severe symptom reported — call emergency services');
  }

  const reasoningBullets = [
    `Symptoms text length: ${text.length} characters — used to determine symptom context.`,
    `Pain level contribution to severity: ${pain}/10.`,
    `Body parts reported: ${bodyParts.join(', ') || 'none specified'}.`
  ];

  return {
    id: `sym-${seed.toString(16).slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    topConditions,
    severityScore,
    redFlags,
    reasoningBullets
  };
}

/**
 * analyzeImage
 * Input: file buffer (req.file), annotations (client drawn), latencyOverride
 * Returns: overlays + detected patterns
 */
async function analyzeImage({ fileBuffer, originalName = 'image.jpg', annotations = [], latencyOverride }) {
  const seed = deterministicHashSeed(originalName + fileBuffer.length);
  const latency = latencyOverride ?? 900;
  await simulateLatency(latency);

  // Create deterministic overlay examples (mock)
  const overlays = [
    {
      id: `o-${seed % 1000}`,
      x: 0.12,
      y: 0.18,
      width: 0.35,
      height: 0.25,
      label: 'Suspicious rash region',
      confidence: 0.78
    },
    {
      id: `o-${(seed + 7) % 1000}`,
      x: 0.6,
      y: 0.5,
      width: 0.25,
      height: 0.2,
      label: 'Secondary marking / discoloration',
      confidence: 0.62
    }
  ];

  // Suggest conditions lightly biased by overlays
  const detectedPatterns = pickTopNFromListDeterministic(SAMPLE_CONDITIONS, 2, seed + 3);

  return {
    id: `img-${seed.toString(16).slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    overlays,
    detectedPatterns,
    suggestedLabels: overlays.map((o) => o.label),
    notes: [`Image "${originalName}" analyzed (mock). Overlays are relative coordinates [0..1].`]
  };
}

/**
 * transcribeAudio
 * Input: audioBuffer, filename, latencyOverride
 * Returns: transcription and confidence
 *
 * NOTE: Replace with real speech-to-text service or Gemini speech capabilities.
 */
async function transcribeAudio({ audioBuffer, filename = 'audio.wav', latencyOverride }) {
  const seed = deterministicHashSeed(filename + (audioBuffer ? audioBuffer.length : 0));
  const latency = latencyOverride ?? 800;
  await simulateLatency(latency);

  // produce deterministic sample transcriptions
  const candidates = [
    'I have a persistent dry cough for three days',
    'My chest feels tight when I breathe deeply',
    'There is a red itchy rash on my forearm',
    'I have a fever and sore throat'
  ];
  const index = seed % candidates.length;
  return {
    transcription: candidates[index],
    confidence: clamp(0.6 + (seed % 40) / 100, 0, 1)
  };
}

/**
 * combineMultimodal
 * Input: { text, transcription, images[], annotations, bodyParts, tags, pain, duration, latencyOverride }
 * Returns: complete triage report object
 *
 * This function demonstrates how the backend would consolidate results from
 * analyzeSymptoms, analyzeImage, and transcribeAudio and produce a final report.
 * Replace with a real reasoning call (Gemini / orchestration) in production.
 */
async function combineMultimodal({ text, transcription, images = [], annotations = [], bodyParts = [], tags = [], pain = 0, duration = '2 days', latencyOverride }) {
  // run sub-analyses deterministically
  const symptomAnalysis = await analyzeSymptoms({ text: text || transcription || '', pain, duration, tags, bodyParts, latencyOverride });
  const imageAnalyses = [];
  for (const img of images) {
    // img should include {originalname, buffer}
    const imgRes = await analyzeImage({ fileBuffer: img.buffer || Buffer.from(''), originalName: img.originalname || 'upload.jpg', annotations: img.annotations || [], latencyOverride });
    imageAnalyses.push(imgRes);
  }

  // Aggregate probabilities simply by merging topConditions
  const combinedSeed = deterministicHashSeed(text + (transcription || '') + JSON.stringify(bodyParts));
  let combinedConditions = pickTopNFromListDeterministic(SAMPLE_CONDITIONS, 4, combinedSeed);

  // if image returned patterns, bias first cond to image suggestion
  if (imageAnalyses.length > 0 && imageAnalyses[0].detectedPatterns && imageAnalyses[0].detectedPatterns.length > 0) {
    combinedConditions[0] = imageAnalyses[0].detectedPatterns[0];
  }

  // final severity: average of symptom severity + image clues
  const severityScore = clamp(Math.round((symptomAnalysis.severityScore + (imageAnalyses.reduce((s, i) => s + (i.overlays[0]?.confidence || 0) * 100, 0) / Math.max(1, imageAnalyses.length))) / 2), 0, 100);

  const redFlags = [...symptomAnalysis.redFlags];
  if (severityScore > 85) {
    redFlags.push('High overall severity detected — consider urgent evaluation.');
  }

  const reasoning = [
    ...(symptomAnalysis.reasoningBullets || []),
    ...(imageAnalyses.flatMap(i => i.notes) || []),
    `Combined reasoning seed: ${combinedSeed}`
  ];

  return {
    id: `report-${combinedSeed.toString(16).slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    inputs: { text, transcription, bodyParts, tags, pain, duration },
    symptomAnalysis,
    imageAnalyses,
    combined: {
      topConditions: combinedConditions,
      severityScore,
      redFlags,
      reasoning
    }
  };
}

////////////////////////////////////////////////////////////////////////////////
// API Endpoints
////////////////////////////////////////////////////////////////////////////////

/**
 * POST /api/analyze-symptoms
 * Body: { text, pain, duration, tags, bodyParts, latency }
 */
app.post('/api/analyze-symptoms', async (req, res) => {
  try {
    const { text = '', pain = 0, duration = '2 days', tags = [], bodyParts = [], latency } = req.body || {};
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'text is required' });
    }
    const data = await analyzeSymptoms({ text, pain, duration, tags, bodyParts, latencyOverride: latency });
    return res.json(data);
  } catch (err) {
    console.error('analyze-symptoms error', err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

/**
 * POST /api/analyze-image
 * multipart/form-data with file (field name: file) and optional JSON field annotations
 */
app.post('/api/analyze-image', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'file is required' });
    const annotations = req.body.annotations ? JSON.parse(req.body.annotations) : [];
    const latency = req.body.latency ? Number(req.body.latency) : undefined;
    const result = await analyzeImage({ fileBuffer: req.file.buffer, originalName: req.file.originalname, annotations, latencyOverride: latency });
    return res.json(result);
  } catch (err) {
    console.error('analyze-image error', err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

/**
 * POST /api/transcribe-audio
 * multipart/form-data with file (field name: audio)
 */
app.post('/api/transcribe-audio', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'audio file is required' });
    const latency = req.body.latency ? Number(req.body.latency) : undefined;
    const result = await transcribeAudio({ audioBuffer: req.file.buffer, filename: req.file.originalname, latencyOverride: latency });
    return res.json(result);
  } catch (err) {
    console.error('transcribe-audio error', err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

/**
 * POST /api/combine-multimodal
 * Body JSON:
 * {
 *   text, transcription,
 *   images: [{ originalname, (client may send base64 or not) }],
 *   annotations: [...],
 *   bodyParts: [...],
 *   tags: [...],
 *   pain, duration, latency
 * }
 *
 * For demo we accept images as link to previously uploaded resource or empty buffers.
 * For real deployment, send references to server-side stored images or multipart upload.
 */
app.post('/api/combine-multimodal', upload.array('images'), async (req, res) => {
  try {
    // If images were uploaded as multipart, they are in req.files
    const multipartFiles = (req.files || []).map((f) => ({ originalname: f.originalname, buffer: f.buffer }));
    // If client sent JSON body for images, parse them
    const bodyImages = req.body.images ? JSON.parse(req.body.images) : [];
    // combine both sources
    const images = [
      ...multipartFiles,
      // bodyImages entries could be { originalname, base64 } - server should decode if provided.
      ...bodyImages.map((bi) => {
        if (bi.base64) {
          return { originalname: bi.originalname || 'from-client.png', buffer: Buffer.from(bi.base64, 'base64') };
        } else {
          return { originalname: bi.originalname || 'remote', buffer: Buffer.from('') };
        }
      })
    ];

    const {
      text = '',
      transcription = '',
      annotations = [],
      bodyParts = [],
      tags = [],
      pain = 0,
      duration = '2 days',
      latency
    } = req.body || {};

    const parsedAnnotations = Array.isArray(annotations) ? annotations : (typeof annotations === 'string' ? JSON.parse(annotations) : []);

    const report = await combineMultimodal({
      text,
      transcription,
      images,
      annotations: parsedAnnotations,
      bodyParts: Array.isArray(bodyParts) ? bodyParts : (typeof bodyParts === 'string' ? JSON.parse(bodyParts) : []),
      tags: Array.isArray(tags) ? tags : (typeof tags === 'string' ? JSON.parse(tags) : []),
      pain: Number(pain),
      duration,
      latencyOverride: latency ? Number(latency) : undefined
    });

    return res.json(report);
  } catch (err) {
    console.error('combine-multimodal error', err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

/**
 * POST /api/export-report
 * Body: { report: {...}, format: "json" | "markdown" }
 * Returns: downloadable blob (attachment)
 */
app.post('/api/export-report', async (req, res) => {
  try {
    const { report, format = 'json' } = req.body || {};
    if (!report) return res.status(400).json({ error: 'report is required' });

    if (format === 'json') {
      const buff = Buffer.from(JSON.stringify(report, null, 2), 'utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=triage-report-${report.id || 'export'}.json`);
      res.setHeader('Content-Type', 'application/json');
      return res.send(buff);
    } else if (format === 'markdown') {
      // Simple markdown rendering
      let md = `# Triage Report — ${report.id || 'report'}\n\n`;
      md += `**Timestamp:** ${report.timestamp || new Date().toISOString()}\n\n`;
      md += `## Inputs\n\n`;
      md += `- Text: ${report.inputs?.text || 'N/A'}\n`;
      md += `- Transcription: ${report.inputs?.transcription || 'N/A'}\n`;
      md += `- Body parts: ${(report.inputs?.bodyParts || []).join(', ')}\n`;
      md += `- Pain: ${report.inputs?.pain || 'N/A'}\n\n`;
      md += `## Top Conditions\n\n`;
      for (const c of report.combined?.topConditions || []) {
        md += `- ${c.name} — ${c.probability}%\n`;
      }
      md += `\n## Severity Score: ${report.combined?.severityScore || 'N/A'}\n\n`;
      md += `## Red Flags\n`;
      for (const rf of report.combined?.redFlags || []) {
        md += `- ${rf}\n`;
      }
      md += `\n## Reasoning\n`;
      for (const r of report.combined?.reasoning || []) {
        md += `- ${r}\n`;
      }

      const buff = Buffer.from(md, 'utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=triage-report-${report.id || 'export'}.md`);
      res.setHeader('Content-Type', 'text/markdown');
      return res.send(buff);
    } else {
      return res.status(400).json({ error: 'unsupported format' });
    }
  } catch (err) {
    console.error('export-report error', err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

////////////////////////////////////////////////////////////////////////////////
// Example: where to call Gemini 3 Pro (commented guidance)
// Replace or augment the mock functions above with real requests.
// Example pseudocode:
//
// const fetch = require('node-fetch');
// async function callGeminiImageAnalysis(base64Image) {
//   const resp = await fetch('https://api.openai.com/v1/gemini-vision/analyze', {
//     method: 'POST',
//     headers: { 'Authorization': `Bearer ${process.env.GEMINI_KEY}`, 'Content-Type': 'application/json' },
//     body: JSON.stringify({ image_base64: base64Image, instructions: 'Analyze skin lesion and return bounding boxes + labels' })
//   });
//   const data = await resp.json();
//   // transform data to overlays/detectedPatterns format expected by frontend
//   return transformed;
// }
//
// // Important: handle retry, rate limits, error handling, and never log PHI or sensitive data.
// //
////////////////////////////////////////////////////////////////////////////////

app.get('/', (req, res) => {
  res.send({ status: 'mediquery-backend-demo', time: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`MediQuery XR demo backend started on http://localhost:${PORT}`);
  console.log('Endpoints: /api/analyze-symptoms, /api/analyze-image, /api/transcribe-audio, /api/combine-multimodal, /api/export-report');
});