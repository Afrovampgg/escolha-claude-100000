/**
 * services/paymentService.ts
 *
 * Centralizes all network calls related to session registration, access-code
 * validation, and AI report generation. Consolidating this logic here (instead
 * of duplicating inline fetch calls across App.tsx) keeps the request/response
 * shape consistent and makes cross-cutting concerns — timeouts, structured
 * error codes, retries — easy to change in one place.
 *
 * NOTE: this module intentionally does NOT include a receipt-submission /
 * validation system. Payment confirmation and access-code delivery are
 * handled entirely through the WhatsApp bot (manual review + OCR), by design.
 */

import type { UserInfo, CareerReport } from '../types';

export interface SessionResponse {
  success: boolean;
  token: string;
  userId: string;
}

export interface ValidateCodeResponse {
  success: boolean;
  unlockToken: string;
  reportMeta: {
    profileId: string;
    unlockedAt: string;
  };
}

export interface ApiErrorBody {
  error?: string;
  details?: string;
  code?: string;
}

/**
 * Custom error subclass that carries the server's machine-readable error
 * `code` (e.g. "SESSION_INVALID") alongside the human-readable message, so
 * callers can programmatically decide whether an error is recoverable
 * (like a stale session, which can be silently retried) versus one that
 * must be shown to the user as-is (like an already-used access code).
 */
export class ApiError extends Error {
  code?: string;
  constructor(message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

/** Parses a JSON error body from a failed response, with a safe fallback message. */
async function extractError(response: Response, fallback: string): Promise<ApiError> {
  try {
    const data: ApiErrorBody = await response.json();
    const base = data.error || fallback;
    // Surface `details` too when present — the server includes it specifically
    // to help diagnose failures (e.g. the real Gemini API error), and hiding
    // it from the client makes bugs much harder to report/reproduce.
    const message = data.details && data.details !== base ? `${base} (${data.details})` : base;
    return new ApiError(message, data.code);
  } catch {
    return new ApiError(fallback);
  }
}

/**
 * Wraps fetch() with a hard timeout so a slow/unreachable backend (e.g. a
 * Firestore hiccup) surfaces as a clear, timely error instead of leaving the
 * user staring at an infinite spinner.
 */
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs = 15000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new ApiError('O servidor demorou demais para responder. Verifique sua conexão e tente novamente.', 'TIMEOUT');
    }
    throw new ApiError('Não foi possível conectar ao servidor. Verifique sua conexão com a internet.', 'NETWORK_ERROR');
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Registers a new anonymous session for the user and returns a signed JWT
 * used to authenticate subsequent /api/validate-code calls.
 */
export async function registerSession(userInfo: UserInfo): Promise<SessionResponse> {
  const response = await fetchWithTimeout('/api/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userInfo }),
  });

  if (!response.ok) {
    throw await extractError(response, 'Falha ao iniciar sessão.');
  }

  return response.json();
}

/**
 * Validates an access code against the server (Firestore transaction), marking
 * it used atomically if valid. Returns an unlock token used to fetch the
 * full AI-generated report.
 */
export async function validateAccessCode(
  code: string,
  resultType: string,
  sessionToken: string
): Promise<ValidateCodeResponse> {
  const response = await fetchWithTimeout('/api/validate-code', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionToken}`,
    },
    body: JSON.stringify({ code, resultType }),
  });

  if (!response.ok) {
    throw await extractError(response, 'Código inválido ou falha na verificação.');
  }

  return response.json();
}

/**
 * Requests the full, personalized AI-generated career report from the server.
 * Requires a valid unlock token obtained from validateAccessCode().
 */
export async function fetchDetailedReport(
  unlockToken: string,
  userInfo: UserInfo,
  scores: Record<string, number>,
  answers: Record<number, number>
): Promise<CareerReport> {
  const response = await fetchWithTimeout(
    '/api/generate-report',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-unlock-token': unlockToken,
      },
      body: JSON.stringify({ userInfo, scores, answers }),
    },
    45000 // report generation via Gemini can legitimately take longer than other calls
  );

  if (!response.ok) {
    throw await extractError(response, 'Falha ao gerar o relatório detalhado por IA.');
  }

  return response.json();
}
