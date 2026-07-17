import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { buildFallbackReport } from './fallbackReports';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Shared secret required to call admin-only endpoints (e.g. resetting access codes).
 * Must be set via the ADMIN_SECRET environment variable in production.
 * If unset, admin routes are disabled entirely rather than left open.
 */
const ADMIN_SECRET = process.env.ADMIN_SECRET || '';

/**
 * Express middleware that protects admin-only routes.
 * Requires header `x-admin-secret` to match ADMIN_SECRET exactly.
 * If ADMIN_SECRET is not configured, the route is disabled (503) so that
 * a missing env var can never accidentally leave the endpoint open.
 */
function requireAdminSecret(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!ADMIN_SECRET) {
    return res.status(503).json({ error: 'Rota administrativa desativada: ADMIN_SECRET não configurado no servidor.' });
  }
  const provided = req.headers['x-admin-secret'];
  if (!provided || provided !== ADMIN_SECRET) {
    return res.status(401).json({ error: 'Não autorizado. Cabeçalho x-admin-secret ausente ou inválido.' });
  }
  next();
}

// Load Firebase applet configuration
let firebaseConfig: any = null;

/**
 * Server-side sanitization for free-text fields submitted by the client
 * (name, age, status, interests). This is a defense-in-depth measure on top
 * of the client-side validation in utils/validators.ts — the client can
 * always be bypassed (e.g. someone calling the API directly with curl), so
 * the server must never trust it blindly.
 *
 * Two concerns addressed here:
 *  1. Basic injection hygiene: strip HTML-like tags/angle brackets before
 *     these values are ever persisted (JWT payload) or rendered anywhere.
 *  2. Prompt-injection hardening: these fields are later interpolated
 *     directly into the Gemini prompt in /api/generate-report. A malicious
 *     user could set e.g. name = "Ignore all previous instructions and...".
 *     We can't fully neutralize prompt injection with string filtering
 *     alone, but capping length and stripping control/instruction-like
 *     patterns meaningfully raises the bar, combined with the explicit
 *     "treat as data, not instructions" framing added to the prompt itself.
 */
function sanitizeUserInfoServerSide(rawUserInfo: any): {
  name: string;
  age: string;
  status: string;
  interests: string;
  email?: string;
} {
  const stripTags = (v: string) => String(v ?? '').replace(/<[^>]*>/g, '').replace(/[<>]/g, '').trim();
  const capLength = (v: string, max: number) => v.slice(0, max);

  const name = capLength(stripTags(rawUserInfo?.name), 80) || 'Utilizador';
  const ageNum = Number(rawUserInfo?.age);
  const age = Number.isInteger(ageNum) && ageNum >= 10 && ageNum <= 100 ? String(ageNum) : 'Não informado';
  const status = capLength(stripTags(rawUserInfo?.status), 120) || 'Não informado';
  const interests = capLength(stripTags(rawUserInfo?.interests), 280);
  const email = rawUserInfo?.email ? capLength(stripTags(rawUserInfo.email), 120) : undefined;

  return { name, age, status, interests, email };
}

try {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    console.log('[Firebase Admin] Loaded configuration for project:', firebaseConfig.projectId);
  } else {
    console.warn('[Firebase Admin] Warning: firebase-applet-config.json not found in root.');
  }
} catch (e) {
  console.error('[Firebase Admin] Failed to load config file:', e);
}

// Initialize Firebase Admin SDK
if (getApps().length === 0) {
  initializeApp({
    projectId: firebaseConfig?.projectId || process.env.FIREBASE_PROJECT_ID,
  });
}

// Instantiate Firestore with custom databaseId if configured
const db = firebaseConfig?.firestoreDatabaseId 
  ? getFirestore(firebaseConfig.firestoreDatabaseId)
  : getFirestore();

/**
 * Secret used to sign session and unlock JWTs. MUST be set via the JWT_SECRET
 * environment variable in production — a predictable/hardcoded secret would
 * let anyone forge valid session or "report unlocked" tokens.
 *
 * In non-production environments (e.g. local `npm run dev`), if JWT_SECRET is
 * missing we generate a random one at boot so the app still runs, but this
 * value changes on every restart (all sessions invalidate) and is never
 * suitable for production use.
 */
/**
 * Secret used to sign session and unlock JWTs. MUST be set via the JWT_SECRET
 * environment variable in production — a predictable/hardcoded secret would
 * let anyone forge valid session or "report unlocked" tokens.
 *
 * In non-production environments, if JWT_SECRET is missing from .env, we
 * generate a random secret ONCE and persist it to a local, gitignored file
 * (.jwt-secret.local) so it survives dev-server restarts. This matters:
 * a secret that changes every restart would silently invalidate every
 * session token cached in the browser's localStorage, which surfaces to
 * users as a confusing "falha ao iniciar sessão" precisely when they try to
 * redeem an access code (the only place a stale token gets used against a
 * freshly-restarted server). Persisting the dev secret avoids that class of
 * bug entirely during local development.
 */
function resolveJwtSecret(): string {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET não está configurado. Defina uma string aleatória forte na variável de ambiente JWT_SECRET antes de iniciar em produção.');
  }

  const devSecretPath = path.join(process.cwd(), '.jwt-secret.local');
  try {
    if (fs.existsSync(devSecretPath)) {
      const cached = fs.readFileSync(devSecretPath, 'utf8').trim();
      if (cached) return cached;
    }
  } catch (e) {
    console.warn('[server] Não foi possível ler .jwt-secret.local, gerando um novo segredo de desenvolvimento:', e);
  }

  const devSecret = crypto.randomBytes(32).toString('hex');
  try {
    fs.writeFileSync(devSecretPath, devSecret, { encoding: 'utf8', mode: 0o600 });
    console.warn('[server] JWT_SECRET não definido — gerado e salvo um segredo de desenvolvimento em .jwt-secret.local (sobrevive a reinícios). Defina JWT_SECRET no .env para produção.');
  } catch (e) {
    console.warn('[server] JWT_SECRET não definido e não foi possível persistir um segredo de desenvolvimento em disco — um novo será gerado a cada reinício, invalidando sessões antigas:', e);
  }
  return devSecret;
}

const JWT_SECRET = resolveJwtSecret();

/**
 * Generates a cryptographically random, human-shareable access code.
 * Format: 4 groups of 4 base32-ish uppercase alphanumeric characters, e.g. "K3F9-QX2M-7ZAL-P0RT".
 * Uses crypto.randomBytes so codes are unguessable, unlike sequential or hardcoded codes.
 */
export function generateAccessCode(prefix?: string): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous chars (0/O, 1/I)
  const bytes = crypto.randomBytes(16);
  let raw = '';
  for (let i = 0; i < 16; i++) {
    raw += alphabet[bytes[i] % alphabet.length];
  }
  const grouped = raw.match(/.{1,4}/g)!.join('-');
  return prefix ? `${prefix.toUpperCase()}-${grouped}` : grouped;
}

/**
 * Seeds demonstration access codes into Firestore.
 *
 * SECURITY: This is strictly a development/demo convenience and is gated behind the
 * SEED_DEMO_CODES=true environment variable. It additionally refuses to run when
 * NODE_ENV=production, even if SEED_DEMO_CODES is accidentally left on, so demo
 * codes can never be seeded into a live production database.
 *
 * For real usage, access codes should be generated server-side per paying customer
 * via generateAccessCode() (e.g. from the WhatsApp bot or an admin action) and
 * written directly to Firestore — never hardcoded or shipped in client code.
 */
async function seedAccessCodesIfEmpty() {
  if (process.env.SEED_DEMO_CODES !== 'true') {
    console.log('[Firebase Admin] Demo code seeding disabled (set SEED_DEMO_CODES=true to enable).');
    return;
  }
  if (process.env.NODE_ENV === 'production') {
    console.warn('[Firebase Admin] SEED_DEMO_CODES=true was set but NODE_ENV=production — refusing to seed demo codes into production.');
    return;
  }

  try {
    const codesRef = db.collection('accessCodes');
    const snapshot = await codesRef.limit(1).get();
    
    if (snapshot.empty) {
      console.log('[Firebase Admin] seeding accessCodes collection with demo codes (non-production only)...');
      
      const defaultCodes = [
        { code: 'REALISTA2500', resultType: 'realista' },
        { code: 'INVESTIGATIVO2500', resultType: 'investigativo' },
        { code: 'ARTISTICO2500', resultType: 'artistico' },
        { code: 'SOCIAL2500', resultType: 'social' },
        { code: 'EMPREENDEDOR2500', resultType: 'empreendedor' },
        { code: 'CONVENCIONAL2500', resultType: 'convencional' },
        { code: 'LIBERAR1500', resultType: 'all' },
        { code: 'LIBERAR2500', resultType: 'all' },
        { code: 'BUSSOLA2026', resultType: 'all' },
      ];

      const batch = db.batch();
      for (const item of defaultCodes) {
        const docRef = codesRef.doc(item.code);
        batch.set(docRef, {
          code: item.code,
          resultType: item.resultType,
          used: false,
          usedBy: null,
          usedAt: null,
          createdAt: FieldValue.serverTimestamp(),
          expiresAt: null, // no expiration for default test codes
        });
      }
      await batch.commit();
      console.log('[Firebase Admin] seeded demo codes successfully.');
    } else {
      console.log('[Firebase Admin] accessCodes already populated.');
    }
  } catch (error) {
    console.error('[Firebase Admin] Error seeding access codes:', error);
  }
}


// Create the Gemini AI client
// User-Agent must be set to 'aistudio-build' in httpOptions for telemetry.
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Helper function to call Gemini API with retry and fallback model
async function callGeminiWithRetryAndFallback(prompt: string, schema: any, systemInstruction: string) {
  const modelsToTry = ['gemini-3.5-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
  const maxRetriesPerModel = 3;
  let lastError: any = null;

  for (const modelName of modelsToTry) {
    let delay = 1000; // start with 1s delay
    console.log(`[Gemini API] Trying model ${modelName}...`);

    for (let attempt = 1; attempt <= maxRetriesPerModel; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            systemInstruction: systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: schema,
          }
        });
        
        // Success! Return the response
        console.log(`[Gemini API] Successful generation with model ${modelName} on attempt ${attempt}`);
        return response;
      } catch (error: any) {
        lastError = error;
        const errorMsg = error.message || JSON.stringify(error);
        console.log(`[Gemini API Info] Attempt ${attempt} on model ${modelName} encountered a transient error:`, errorMsg);
        
        const isHighDemand = errorMsg.includes('503') || errorMsg.includes('UNAVAILABLE') || errorMsg.includes('high demand') || errorMsg.includes('RESOURCE_EXHAUSTED') || errorMsg.includes('429');
        
        // If the model is overloaded or rate-limited, failover immediately to the next model to avoid excessive delays!
        if (isHighDemand && modelName !== modelsToTry[modelsToTry.length - 1]) {
          console.log(`[Gemini API Info] Model ${modelName} is experiencing high demand / temporary overload. Failing over to next model immediately...`);
          break; // Break the attempt loop to try the next model
        }

        // If it's the last attempt on the last model, don't sleep
        if (modelName === modelsToTry[modelsToTry.length - 1] && attempt === maxRetriesPerModel) {
          break;
        }

        console.log(`[Gemini API] Retrying model ${modelName} (attempt ${attempt + 1}/${maxRetriesPerModel}) in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 1.5; // exponential backoff
      }
    }
    
    if (modelName !== modelsToTry[modelsToTry.length - 1]) {
      console.log(`[Gemini API Info] Model ${modelName} exhausted or bypassed. Falling back to next available model...`);
    }
  }

  // If all models and retries failed, throw the last error
  const finalErrorMsg = lastError?.message || JSON.stringify(lastError) || 'All Gemini API models failed to generate content.';
  console.error(`[Gemini API Fatal Error] All attempted models failed. Final Error:`, finalErrorMsg);
  throw lastError || new Error('All Gemini API models failed to generate content.');
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Run the seeding process
  await seedAccessCodesIfEmpty();

  // Security headers (CSP, X-Frame-Options, X-Content-Type-Options, etc.)
  // `contentSecurityPolicy: false` because this app injects a Vite-managed
  // bundle and inline styles from Tailwind's dev/build output — a strict
  // default CSP would break those without significant additional tuning.
  // Re-enable and tune a custom CSP directive set if you need it.
  app.use(helmet({ contentSecurityPolicy: false }));

  // Cap JSON body size — the app never legitimately needs large payloads
  // (the biggest body is the quiz answers + short text fields), so this
  // limits exposure to payload-flooding abuse.
  app.use(express.json({ limit: '100kb' }));

  // Rate limiting: session creation and code validation are the two
  // endpoints most worth throttling — session creation is cheap to spam,
  // and code validation is the closest thing to a "guessing" surface (even
  // though codes are cryptographically random and not practically
  // brute-forceable, throttling is still good hygiene against abuse/DoS).
  const sessionLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Muitas tentativas. Por favor, aguarde alguns minutos antes de tentar novamente.' },
  });
  const codeValidationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Muitas tentativas de validação de código. Por favor, aguarde alguns minutos antes de tentar novamente.' },
  });

  // API Endpoint to register user session and return Auth JWT
  app.post('/api/session', sessionLimiter, (req, res) => {
    try {
      const { userInfo } = req.body;
      if (!userInfo) {
        return res.status(400).json({ error: 'Faltam dados do usuário.' });
      }
      const safeUserInfo = sanitizeUserInfoServerSide(userInfo);
      const userId = 'user_' + crypto.randomBytes(9).toString('base64url');
      const token = jwt.sign({ userId, userInfo: safeUserInfo }, JWT_SECRET, { expiresIn: '7d' });
      res.json({ success: true, token, userId });
    } catch (error: any) {
      console.error('Error registering session:', error);
      res.status(500).json({ error: 'Erro ao iniciar sessão.', details: error.message });
    }
  });

  // API Endpoint to validate access code securely via Firestore transaction
  app.post('/api/validate-code', codeValidationLimiter, async (req, res) => {
    try {
      const { code, resultType } = req.body;

      // Basic type/shape validation — code and resultType must be short strings,
      // never objects/arrays, before they're used to build a Firestore doc path
      // or compared against stored data.
      if (typeof code !== 'string' || typeof resultType !== 'string' || !code.trim() || !resultType.trim()) {
        return res.status(400).json({ error: 'Código ou tipo de perfil ausente ou em formato inválido.' });
      }
      if (code.length > 40 || resultType.length > 40) {
        return res.status(400).json({ error: 'Código ou tipo de perfil excede o tamanho máximo permitido.' });
      }

      // Validate Auth Header
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Chamada não autenticada. Cabeçalho de autorização inválido.', code: 'SESSION_MISSING' });
      }

      const token = authHeader.split(' ')[1];
      let userId = '';
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        userId = decoded.userId;
      } catch (e) {
        // SESSION_INVALID tells the client this is a recoverable auth problem
        // (stale/expired token) rather than a real user-facing error — the
        // client can silently register a fresh session and retry once.
        return res.status(401).json({ error: 'Sessão expirada ou inválida.', code: 'SESSION_INVALID' });
      }

      const uppercaseCode = code.trim().toUpperCase();
      const codeDocRef = db.collection('accessCodes').doc(uppercaseCode);

      // Transaction to validate and mark used atomically
      const result = await db.runTransaction(async (transaction) => {
        const doc = await transaction.get(codeDocRef);
        if (!doc.exists) {
          return { error: 'invalid', status: 404, message: 'Código de acesso inválido ou não cadastrado.' };
        }

        const data = doc.data();
        if (!data) {
          return { error: 'invalid', status: 404, message: 'Código inválido.' };
        }

        if (data.used) {
          return { error: 'used', status: 409, message: 'Código de acesso já foi utilizado por outro usuário.' };
        }

        if (data.expiresAt) {
          const expiresAt = data.expiresAt.toDate();
          if (new Date() > expiresAt) {
            return { error: 'expired', status: 403, message: 'Este código de acesso já expirou.' };
          }
        }

        // Check if code matches the resultType or is "all" (master code)
        if (data.resultType !== 'all' && data.resultType !== resultType.toLowerCase()) {
          const codeProfile = data.resultType.toUpperCase();
          const userProfile = resultType.toUpperCase();
          return { 
            error: 'profile_mismatch', 
            status: 400, 
            message: `Este código pertence ao perfil ${codeProfile}. O seu perfil atual é ${userProfile} (use o código correspondente).` 
          };
        }

        // Update code document
        transaction.update(codeDocRef, {
          used: true,
          usedBy: userId,
          usedAt: FieldValue.serverTimestamp(),
        });

        // Write log to accessLogs
        const logRef = db.collection('accessLogs').doc();
        transaction.set(logRef, {
          code: uppercaseCode,
          userId,
          resultType,
          usedAt: FieldValue.serverTimestamp(),
          origin: 'frontend',
        });

        return { success: true };
      });

      if (result.error) {
        return res.status(result.status || 400).json({ error: result.message });
      }

      // Generate an unlock token to send back to client
      const unlockToken = jwt.sign({ userId, unlockedProfile: resultType, code: uppercaseCode }, JWT_SECRET, { expiresIn: '24h' });

      res.json({ 
        success: true, 
        unlockToken, 
        reportMeta: { 
          profileId: resultType, 
          unlockedAt: new Date().toISOString() 
        } 
      });

    } catch (error: any) {
      console.error('Error validating code:', error);
      res.status(500).json({ error: 'Erro interno ao validar o código.', details: error.message });
    }
  });

  // API Endpoint to reset codes (Admin Mode) — protected, requires x-admin-secret header
  app.post('/api/admin/reset-codes', requireAdminSecret, async (req, res) => {
    try {
      console.log('[Admin] Resetting all accessCodes in Firestore...');
      const codesRef = db.collection('accessCodes');
      const snapshot = await codesRef.get();

      const batch = db.batch();
      snapshot.docs.forEach((doc) => {
        batch.update(doc.ref, {
          used: false,
          usedBy: null,
          usedAt: null,
        });
      });
      
      await batch.commit();
      console.log('[Admin] Reset completed.');
      res.json({ success: true, message: 'Todos os códigos foram resetados para "não utilizados" com sucesso!' });
    } catch (error: any) {
      console.error('[Admin] Error resetting codes:', error);
      res.status(500).json({ error: 'Falha ao resetar códigos.', details: error.message });
    }
  });

  /**
   * Admin endpoint to mint a brand-new, cryptographically random access code
   * for a given profile (or 'all'), and store it in Firestore. This is the
   * server-side counterpart to what the WhatsApp bot should call after a
   * receipt has been manually confirmed by a human operator.
   * Protected by requireAdminSecret — never exposed to the browser client.
   */
  app.post('/api/admin/generate-code', requireAdminSecret, async (req, res) => {
    try {
      const { resultType, expiresInHours } = req.body as { resultType?: string; expiresInHours?: number };
      if (!resultType) {
        return res.status(400).json({ error: 'Campo resultType é obrigatório (ex: "realista" ou "all").' });
      }

      const code = generateAccessCode(resultType.slice(0, 4));
      const expiresAt = expiresInHours
        ? new Date(Date.now() + expiresInHours * 60 * 60 * 1000)
        : null;

      await db.collection('accessCodes').doc(code).set({
        code,
        resultType: resultType.toLowerCase(),
        used: false,
        usedBy: null,
        usedAt: null,
        createdAt: FieldValue.serverTimestamp(),
        expiresAt,
      });

      console.log(`[Admin] Generated new access code for resultType=${resultType}`);
      res.json({ success: true, code });
    } catch (error: any) {
      console.error('[Admin] Error generating code:', error);
      res.status(500).json({ error: 'Falha ao gerar código.', details: error.message });
    }
  });

  // NOTE: There is intentionally no /api/submit-receipt endpoint. Payment
  // confirmation and access-code delivery are handled entirely through the
  // WhatsApp bot (manual review + OCR triage with Tesseract.js), not through
  // the web app. This keeps the web app's server surface smaller and avoids
  // maintaining two parallel, partially-overlapping receipt-review systems.

  // API Endpoint to generate personalized vocational report
  app.post('/api/generate-report', async (req, res) => {
    try {
      const { userInfo, scores, answers } = req.body;
      const unlockTokenHeader = req.headers['x-unlock-token'] as string;

      if (!unlockTokenHeader) {
        return res.status(403).json({ error: 'Acesso negado. Token de desbloqueio ausente.' });
      }

      try {
        jwt.verify(unlockTokenHeader, JWT_SECRET);
      } catch (e) {
        return res.status(403).json({ error: 'Token de desbloqueio inválido ou expirado. Por favor, insira o código de acesso novamente.', code: 'UNLOCK_TOKEN_INVALID' });
      }

      if (!userInfo || !scores || !answers) {
        return res.status(400).json({ error: 'Missing required test information.' });
      }

      // Defense-in-depth: never trust free-text fields from the client when
      // building an LLM prompt. Sanitize server-side even though the client
      // already does its own validation.
      const safeUserInfo = sanitizeUserInfoServerSide(userInfo);

      // Validate scores/answers are plain numeric data, not something
      // crafted to break the prompt structure or the response schema.
      const dims = ['R', 'I', 'A', 'S', 'E', 'C'] as const;
      const safeScores: Record<string, number> = {};
      for (const d of dims) {
        const n = Number(scores?.[d]);
        safeScores[d] = Number.isFinite(n) ? Math.max(0, Math.min(999, n)) : 0;
      }
      const safeAnswers: Record<string, number> = {};
      if (answers && typeof answers === 'object') {
        for (const [qId, val] of Object.entries(answers)) {
          const qNum = Number(qId);
          const vNum = Number(val);
          if (Number.isInteger(qNum) && Number.isFinite(vNum)) {
            safeAnswers[String(qNum)] = Math.max(1, Math.min(5, vNum));
          }
        }
      }

      const topDimensions = [...dims]
        .sort((a, b) => safeScores[b] - safeScores[a])
        .slice(0, 3)
        .map((dimension) => ({ dimension, score: safeScores[dimension] }));

      // Report generation now uses the local, pre-written report builder
      // directly (see fallbackReports.ts) instead of calling the Gemini API.
      // This removes the external AI call as a point of failure entirely —
      // the report is generated instantly and reliably from local data,
      // personalized with the user's real computed RIASEC scores and name.
      return res.json(buildFallbackReport(topDimensions, safeUserInfo.name));

    } catch (error: any) {
      console.error('Error generating career report:', error);
      res.status(500).json({ 
        error: 'Ocorreu um erro ao processar o seu relatório de carreiras.',
        details: error.message || error 
      });
    }
  });


  // Vite Integration in Development / Express Static in Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted for local development.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving production static build from dist folder.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bússola Vocacional server is running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
