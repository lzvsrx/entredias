import { validJourney } from '../site/journey-data.mjs';
import {
  generateRegistrationOptions, verifyRegistrationResponse,
  generateAuthenticationOptions, verifyAuthenticationResponse,
} from '@simplewebauthn/server';
import { handleJourneyShares } from './journey-shares.mjs';
import { handleFollowup } from './followup.mjs';
import { passkeySettings } from './passkeys.mjs';

const cookieName = 'entredias_session';
const sessionLifetime = 60 * 60 * 24 * 7;
const maxDocumentBytes = 512 * 1024;
const encoder = new TextEncoder();

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function json(body, status = 200, extra = {}) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra },
  });
}

async function body(request, max = 32 * 1024) {
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json' || !request.body) {
    throw new RequestError(415, 'Envie um formulário válido.');
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let text = '';
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) {
        await reader.cancel();
        throw new RequestError(413, 'Este registro excede o espaço de armazenamento disponível.');
      }
      text += decoder.decode(value, { stream: true });
    }
    const data = JSON.parse(text + decoder.decode());
    if (!data || Array.isArray(data) || typeof data !== 'object') throw new Error();
    return data;
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(400, 'Formulário inválido.');
  } finally {
    reader.releaseLock();
  }
}

function cookie(value, maxAge, url) {
  const secure = url.protocol === 'https:' ? '; Secure' : '';
  return cookieName + '=' + value + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + maxAge + secure;
}

async function hash(value) {
  const result = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return new Uint8Array(result).toHex();
}

async function session(request, db) {
  const token = request.headers.get('Cookie')?.match(/(?:^|;\s*)entredias_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token) return null;
  return db.prepare(`
    SELECT s.token_hash, a.id, a.display_name, a.document, a.revision
    FROM sessions s JOIN accounts a ON a.id = s.account_id
    WHERE s.token_hash = ? AND s.expires > ?
  `).bind(await hash(token), Date.now()).first();
}

async function openSession(db, account, url) {
  const token = crypto.getRandomValues(new Uint8Array(32)).toHex();
  const now = Date.now();
  await db.batch([
    db.prepare('DELETE FROM sessions WHERE expires <= ?').bind(now),
    db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').bind(await hash(token), account.id, now + sessionLifetime * 1000),
  ]);
  return json({ name: account.display_name }, 200, { 'Set-Cookie': cookie(token, sessionLifetime, url) });
}

async function begin(request, db, url, purpose) {
  const registering = purpose === 'register';
  let account = null;
  let displayName = null;
  if (registering) {
    const input = await body(request);
    displayName = typeof input.name === 'string' ? input.name.trim() : '';
    if (!displayName || displayName.length > 64) throw new RequestError(400, 'Digite um nome de até 64 caracteres.');
    account = crypto.randomUUID();
  }
  const options = registering
    ? await generateRegistrationOptions({
      rpName: 'EntreDias', rpID: url.hostname, userName: displayName,
      userID: encoder.encode(account), attestationType: 'none', supportedAlgorithmIDs: [-7, -257],
      authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
    })
    : await generateAuthenticationOptions({ rpID: url.hostname, userVerification: 'required' });
  const id = crypto.randomUUID();
  const now = Date.now();
  await db.batch([
    db.prepare('DELETE FROM auth_requests WHERE expires <= ?').bind(now),
    db.prepare('INSERT INTO auth_requests VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, purpose, options.challenge, account, displayName, now + 120_000),
  ]);
  return json({ id, options });
}

async function verify(request, db, url, purpose) {
  const { id, credential } = await body(request);
  if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)
    || typeof credential?.id !== 'string' || credential.id.length > 2048) {
    throw new RequestError(400, 'Solicitação de chave de acesso inválida.');
  }
  const challenge = await db.prepare(`
    DELETE FROM auth_requests WHERE id = ? AND purpose = ? AND expires > ?
    RETURNING challenge, account_id, display_name
  `).bind(id, purpose, Date.now()).first();
  if (!challenge) throw new RequestError(400, 'Esta tentativa expirou. Comece de novo.');
  const expected = {
    response: credential, expectedChallenge: challenge.challenge,
    expectedOrigin: url.origin, expectedRPID: url.hostname, requireUserVerification: true,
  };
  if (purpose === 'register') {
    const result = await verifyRegistrationResponse(expected).catch(() => null);
    if (!result?.verified) throw new RequestError(400, 'A chave de acesso não pôde ser confirmada.');
    const key = result.registrationInfo.credential;
    await db.batch([
      db.prepare('INSERT INTO accounts (id, display_name) VALUES (?, ?)')
        .bind(challenge.account_id, challenge.display_name),
      db.prepare('INSERT INTO passkeys (id, account_id, public_key, counter) VALUES (?, ?, ?, ?)')
        .bind(key.id, challenge.account_id, key.publicKey.toBase64(), key.counter),
    ]);
    return openSession(db, { id: challenge.account_id, display_name: challenge.display_name }, url);
  }
  const key = await verifyAssertion(db, expected);
  return openSession(db, { id: key.account_id, display_name: key.display_name }, url);
}

async function verifyAssertion(db, expected, accountId = null) {
  const key = await db.prepare(`
    SELECT p.*, a.display_name FROM passkeys p JOIN accounts a ON a.id = p.account_id
    WHERE p.id = ? AND (? IS NULL OR p.account_id = ?)
  `).bind(expected.response.id, accountId, accountId).first();
  if (!key) throw new RequestError(401, 'Não encontramos essa chave. Use o aparelho ou a conta que guardou sua chave.');
  const result = await verifyAuthenticationResponse({
    ...expected,
    credential: { id: key.id, publicKey: Uint8Array.fromBase64(key.public_key), counter: key.counter },
  }).catch(() => null);
  if (!result?.verified) throw new RequestError(401, 'A chave de acesso não pôde ser confirmada.');
  const updated = await db.prepare('UPDATE passkeys SET counter = ? WHERE id = ? AND counter = ?')
    .bind(result.authenticationInfo.newCounter, key.id, key.counter).run();
  if (!updated.meta.changes) throw new RequestError(409, 'Outra confirmação foi concluída. Tente novamente.');
  return key;
}

function validState(data) {
  const text = (value, max) => typeof value === 'string' && value.length <= max;
  const optional = (value, max) => value === undefined || text(value, max);
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  return object(data) && Array.isArray(data.tasks) && Array.isArray(data.notes) && object(data.plan)
    && (data.journey === undefined || validJourney(data.journey))
    && Object.values(data.plan).every(value => text(value, 2400))
    && data.tasks.every(task => object(task) && text(task.name, 120) && text(task.hour, 5)
      && (task.completedOn == null || text(task.completedOn, 16))
      && (task.reminder === undefined || (typeof task.reminder === 'boolean'
        && (!task.reminder || /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(task.hour))))
      && (task.days === undefined || (Array.isArray(task.days) && task.days.length <= 7
        && task.days.every(day => Number.isInteger(day) && day >= 0 && day <= 6))))
    && data.notes.every(note => object(note) && text(note.text, 2000) && text(note.condition, 120)
      && text(note.date, 40) && Number.isFinite(Date.parse(note.date)) && optional(note.occurred, 10)
      && optional(note.mood, 20) && optional(note.impact, 800));
}

async function api(request, env, url) {
  const { pathname } = url;
  const method = request.method;
  const db = env.APP_DB;
  if (method !== 'GET' && request.headers.get('Origin') !== url.origin) {
    throw new RequestError(403, 'Abra o EntreDias no endereço oficial.');
  }
  const auth = pathname.match(/^\/api\/(register|login)\/(begin|verify)$/);
  const keys = /^\/api\/keys(?:\/(?:confirm|authorize|finish))?$/.test(pathname);
  if ((auth || keys) && method === 'POST') {
    const limit = await env.AUTH_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' });
    if (!limit.success) throw new RequestError(429, 'Muitas tentativas. Espere um minuto e tente de novo.');
  }
  if (keys) {
    const account = await session(request, db);
    if (!account) throw new RequestError(401, 'Entre com sua conta para gerenciar chaves.');
    return passkeySettings(request, db, url, account, { body, json, RequestError, verifyAssertion });
  }
  if (auth && method === 'POST') {
    return auth[2] === 'begin'
      ? begin(request, db, url, auth[1])
      : verify(request, db, url, auth[1]);
  }
  if (pathname === '/api/journey-shares' || pathname.startsWith('/api/journey-shares/')) {
    const active = await session(request, db);
    if (!active) throw new RequestError(401, 'Entre com sua conta para compartilhar a jornada.');
    return handleJourneyShares(request, db, url, active, { body, hash, json, RequestError });
  }
  if (pathname === '/api/followup' || pathname.startsWith('/api/followup/')) {
    const active = await session(request, db);
    if (!active) throw new RequestError(401, 'Entre com sua conta para abrir o acompanhamento.');
    return handleFollowup(request, db, pathname, active, { body, hash, json, RequestError });
  }
  if (pathname === '/api/session' && method === 'GET') {
    const active = await session(request, db);
    return json({ account: active ? { name: active.display_name, revision: active.revision, data: JSON.parse(active.document) } : null });
  }
  if (pathname === '/api/logout' && method === 'POST') {
    const active = await session(request, db);
    if (active) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(active.token_hash).run();
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0, url) });
  }
  if ((pathname === '/api/records' && method === 'PUT') || (pathname === '/api/account' && method === 'DELETE')) {
    const active = await session(request, db);
    if (!active) throw new RequestError(401, 'Sua sessão terminou. Entre novamente.');
    if (method === 'DELETE') {
      await db.prepare('DELETE FROM accounts WHERE id = ?').bind(active.id).run();
      return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0, url) });
    }
    const { revision, data, eraseShares } = await body(request, maxDocumentBytes);
    if (!Number.isSafeInteger(revision) || !validState(data)) throw new RequestError(400, 'Dados de cuidado inválidos.');
    const document = JSON.stringify(data);
    const update = db.prepare(`
      UPDATE accounts SET document = ?, revision = revision + 1
      WHERE id = ? AND revision = ? RETURNING revision
    `).bind(document, active.id, revision);
    let updated;
    if (eraseShares === true) {
      const [result] = await db.batch([
        update,
        db.prepare(`
          DELETE FROM journey_shares WHERE owner_id = ? AND EXISTS (
            SELECT 1 FROM accounts WHERE id = ? AND revision = ? AND document = ?
          )
        `).bind(active.id, active.id, revision + 1, document),
      ]);
      updated = result.results[0];
    } else updated = await update.first();
    if (!updated) {
      const latest = await db.prepare('SELECT document, revision FROM accounts WHERE id = ?').bind(active.id).first();
      if (latest?.document === document) return json({ revision: latest.revision });
      throw new RequestError(409, 'Os registros mudaram em outro aparelho ou aba. Baixe suas anotações antes de recarregar.');
    }
    return json(updated);
  }
  throw new RequestError(404, 'Página não encontrada.');
}

export default {
  async scheduled(controller, env) {
    await env.APP_DB.prepare('DELETE FROM journey_shares WHERE expires_at <= ?')
      .bind(controller.scheduledTime).run();
  },

  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (url.origin !== env.APP_ORIGIN && !(env.LOCAL_TEST === '1' && url.hostname === 'localhost')) {
      return json({ error: 'Use o endereço oficial do EntreDias para acessar sua conta.' }, 403);
    }
    try {
      return await api(request, env, url);
    } catch (error) {
      if (error instanceof RequestError) return json({ error: error.message }, error.status);
      console.error('Falha em operação da conta', url.pathname, error.name);
      return json({ error: 'O serviço está temporariamente indisponível. Tente novamente.' }, 503);
    }
  },
};
