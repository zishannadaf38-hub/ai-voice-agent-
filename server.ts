import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  parseDialogueLines,
  parseWavDurationSeconds,
  selectTtsModel,
  validateSpeechRequest,
} from './src/lib/voiceStudio.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dedicated v1beta client required for speechMetadata & speechConfig in @google/genai >= 3.0
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '1mb' }));

app.post('/api/tts', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({
      error:
        'GEMINI_API_KEY is not configured. Add your key in the Settings > Secrets panel.',
    });
    return;
  }

  const validation = validateSpeechRequest(req.body ?? {});
  if (!validation.ok) {
    res.status(400).json({ error: validation.error });
    return;
  }

  const input = validation.normalized;
  const model = selectTtsModel({
    mode: input.mode,
    engine: input.engine,
    script: input.script,
    singleStyle: input.singleStyle,
  });

  try {
    let response;

    if (input.mode === 'dual') {
      const turns = parseDialogueLines(input.script, input.speakerA, input.speakerB);
      const parts = turns.map((turn) => ({
        text: turn.text,
        speechMetadata: {
          speaker: turn.speaker,
          ...(turn.style ? { style: turn.style } : {}),
        },
      }));

      response = await ttsAi.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts,
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            multiSpeakerVoiceConfig: {
              speakerVoiceConfigs: [
                {
                  speaker: input.speakerA.name,
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: input.speakerA.voice },
                  },
                },
                {
                  speaker: input.speakerB.name,
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: input.speakerB.voice },
                  },
                },
              ],
            },
          },
        },
      });
    } else {
      const part: {
        text: string;
        speechMetadata?: { style: string };
      } = {
        text: input.script,
      };
      if (input.singleStyle) {
        part.speechMetadata = { style: input.singleStyle };
      }

      response = await ttsAi.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [part],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: input.singleVoice },
            },
          },
        },
      });
    }

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    const audioPart = parts.find((p) => p.inlineData?.data);
    const base64Audio = audioPart?.inlineData?.data;

    if (!base64Audio) {
      res.status(502).json({
        error: 'The speech model completed without returning audio data. Try simplifying the script or style prompt.',
      });
      return;
    }

    const wavBuffer = Buffer.from(base64Audio, 'base64');
    const durationSeconds = parseWavDurationSeconds(wavBuffer);

    res.json({
      audioBase64: base64Audio,
      mimeType: audioPart?.inlineData?.mimeType || 'audio/wav',
      model,
      durationSeconds,
      byteLength: wavBuffer.length,
    });
  } catch (err: unknown) {
    const rawMessage =
      err instanceof Error ? err.message : 'Speech generation request failed.';
    const statusCandidate =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : 500;
    const statusCode =
      Number.isInteger(statusCandidate) && statusCandidate >= 400 && statusCandidate < 600
        ? statusCandidate
        : 500;

    let userMessage = rawMessage;
    if (statusCode === 403 || rawMessage.includes('API_KEY_INVALID')) {
      userMessage =
        'The configured API key was rejected. Check your key in Settings > Secrets.';
    } else if (statusCode === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
      userMessage =
        'Speech generation rate limit reached. Wait a moment and try again.';
    }

    console.error('[api/tts] Generation error:', err);
    res.status(statusCode).json({ error: userMessage });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cadence Studio server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
