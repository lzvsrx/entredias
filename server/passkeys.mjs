import {
  generateRegistrationOptions, verifyRegistrationResponse, generateAuthenticationOptions,
} from '@simplewebauthn/server';

const maxKeys = 5;
const encoder = new TextEncoder();

async function keysFor(db, accountId) {
  const result = await db.prepare('SELECT id, label, created_at FROM passkeys WHERE account_id = ? ORDER BY created_at, id')
    .bind(accountId).all();
  return result.results;
}

async function newAction(db, account, operation, options, label = null, target = null) {
  const id = crypto.randomUUID();
  const now = Date.now();
  await db.batch([
    db.prepare('DELETE FROM passkey_actions WHERE expires <= ?').bind(now),
    db.prepare('INSERT INTO passkey_actions VALUES (?, ?, ?, ?, ?, ?, ?)').bind(
      id, account.token_hash, operation, options.challenge, label, target, now + 120_000),
  ]);
  return { id, options };
}

export async function passkeySettings(request, db, url, account, { body, json, RequestError, verifyAssertion }) {
  if (url.pathname === '/api/keys' && request.method === 'GET') {
    return json({ keys: await keysFor(db, account.id) });
  }
  const stage = url.pathname.split('/').at(-1);
  if (request.method !== 'POST' || !['confirm', 'authorize', 'finish'].includes(stage)) {
    throw new RequestError(404, 'Página não encontrada.');
  }

  const input = await body(request);
  if (stage === 'confirm') {
    const { operation, target } = input;
    const keys = await keysFor(db, account.id);
    let label = null;
    let allowed = keys;
    if (operation === 'add') {
      label = typeof input.label === 'string' ? input.label.trim() : '';
      if (!label || label.length > 64) throw new RequestError(400, 'Dê à chave um nome de até 64 caracteres.');
      if (keys.length >= maxKeys) throw new RequestError(400, 'Você já tem cinco chaves. Remova uma antes de adicionar outra.');
    } else if (operation === 'remove') {
      if (!keys.some(key => key.id === target)) throw new RequestError(404, 'Chave não encontrada.');
      allowed = keys.filter(key => key.id !== target);
      if (!allowed.length) throw new RequestError(400, 'Adicione outra chave antes de remover esta.');
    } else {
      throw new RequestError(400, 'Operação inválida.');
    }
    const options = await generateAuthenticationOptions({
      rpID: url.hostname, userVerification: 'required',
      allowCredentials: allowed.map(key => ({ id: key.id })),
    });
    return json(await newAction(db, account, operation, options, label, operation === 'remove' ? target : null));
  }

  const { id, credential } = input;
  if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)
    || typeof credential?.id !== 'string' || credential.id.length > 2048) {
    throw new RequestError(400, 'Confirmação inválida.');
  }
  const action = await db.prepare(`
    DELETE FROM passkey_actions WHERE id = ? AND session_hash = ? AND expires > ?
    AND (operation = 'register') = ?
    RETURNING operation, challenge, label, target
  `).bind(id, account.token_hash, Date.now(), stage === 'finish' ? 1 : 0).first();
  if (!action) throw new RequestError(400, 'Esta confirmação expirou. Comece de novo.');
  const expected = {
    response: credential, expectedChallenge: action.challenge,
    expectedOrigin: url.origin, expectedRPID: url.hostname, requireUserVerification: true,
  };

  if (stage === 'finish') {
    const result = await verifyRegistrationResponse(expected).catch(() => null);
    if (!result?.verified) throw new RequestError(400, 'A nova chave não pôde ser confirmada.');
    const key = result.registrationInfo.credential;
    const saved = await db.prepare(`
      INSERT INTO passkeys (id, account_id, public_key, counter, label, created_at)
      SELECT ?, ?, ?, ?, ?, ? WHERE
        EXISTS (SELECT 1 FROM sessions WHERE token_hash = ? AND expires > ?)
        AND (SELECT COUNT(*) FROM passkeys WHERE account_id = ?) < ?
      ON CONFLICT(id) DO NOTHING
    `).bind(key.id, account.id, key.publicKey.toBase64(), key.counter, action.label, Date.now(),
      account.token_hash, Date.now(), account.id, maxKeys).run();
    if (!saved.meta.changes) throw new RequestError(409, 'A nova chave já foi registrada ou o limite de chaves foi atingido.');
    return json({ keys: await keysFor(db, account.id) });
  }

  if (action.target === credential.id) throw new RequestError(400, 'Confirme com uma chave que vai permanecer na conta.');
  await verifyAssertion(db, expected, account.id);
  if (action.operation === 'remove') {
    const [removed] = await db.batch([
      db.prepare(`
        DELETE FROM passkeys WHERE id = ? AND account_id = ?
        AND EXISTS (SELECT 1 FROM passkeys WHERE id = ? AND account_id = ?)
        AND EXISTS (SELECT 1 FROM sessions WHERE token_hash = ? AND expires > ?)
      `).bind(action.target, account.id, credential.id, account.id, account.token_hash, Date.now()),
      db.prepare('DELETE FROM sessions WHERE account_id = ? AND token_hash != ? AND changes() = 1')
        .bind(account.id, account.token_hash),
    ]);
    if (!removed.meta.changes) throw new RequestError(409, 'A lista de chaves mudou. Atualize a página e tente de novo.');
    return json({ keys: await keysFor(db, account.id) });
  }

  const keys = await keysFor(db, account.id);
  const options = await generateRegistrationOptions({
    rpName: 'EntreDias', rpID: url.hostname, userName: account.display_name,
    userID: encoder.encode(account.id), attestationType: 'none', supportedAlgorithmIDs: [-7, -257],
    excludeCredentials: keys.map(key => ({ id: key.id })),
    authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
  });
  return json(await newAction(db, account, 'register', options, action.label));
}
