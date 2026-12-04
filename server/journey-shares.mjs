import { validJourney } from '../site/journey-data.mjs';

const lifetime = 24 * 60 * 60 * 1000;
const maxShares = 10;

export async function handleJourneyShares(request, db, url, account, { body, hash, json, RequestError }) {
  const now = Date.now();
  if (url.pathname === '/api/journey-shares' && request.method === 'GET') {
    const { results } = await db.prepare(`
      SELECT id, created_at, expires_at, opened_at
      FROM journey_shares WHERE owner_id = ? AND expires_at > ? ORDER BY created_at DESC
    `).bind(account.id, now).all();
    return json({ shares: results });
  }

  if (url.pathname === '/api/journey-shares' && request.method === 'POST') {
    const { records } = await body(request, 128 * 1024);
    if (!validJourney(records) || records.length < 1 || records.length > 20) {
      throw new RequestError(400, 'Selecione de 1 a 20 registros para compartilhar.');
    }
    const code = crypto.getRandomValues(new Uint8Array(32)).toHex();
    // Project the public snapshot so unrelated properties never travel with it.
    const document = JSON.stringify(records.map(({ type, title, date, source, details, next, done }) =>
      ({ type, title, date, source, details, next, done })));
    const expires = now + lifetime;
    const [, inserted] = await db.batch([
      db.prepare('DELETE FROM journey_shares WHERE owner_id = ? AND expires_at <= ?').bind(account.id, now),
      db.prepare(`
        INSERT INTO journey_shares (id, owner_id, token_hash, document, created_at, expires_at)
        SELECT ?, ?, ?, ?, ?, ?
        WHERE (SELECT COUNT(*) FROM journey_shares WHERE owner_id = ?) < ?
      `).bind(crypto.randomUUID(), account.id, await hash(code), document, now, expires, account.id, maxShares),
    ]);
    if (!inserted.meta.changes) throw new RequestError(409, 'Revogue um compartilhamento ativo para criar outro.');
    return json({ code, expires });
  }

  if (url.pathname === '/api/journey-shares/open' && request.method === 'POST') {
    const { code } = await body(request);
    if (typeof code !== 'string' || !/^[a-f0-9]{64}$/.test(code)) {
      throw new RequestError(400, 'Confira o código do compartilhamento.');
    }
    const share = await db.prepare(`
      UPDATE journey_shares SET recipient_id = ?, opened_at = ?
      WHERE token_hash = ? AND expires_at > ? AND owner_id != ?
        AND (recipient_id IS NULL OR recipient_id = ?)
      RETURNING document, expires_at
    `).bind(account.id, now, await hash(code), now, account.id, account.id).first();
    if (!share) throw new RequestError(404, 'Código indisponível. Peça um novo código à pessoa que compartilhou.');
    return json({ records: JSON.parse(share.document), expires: share.expires_at });
  }

  const id = url.pathname.match(/^\/api\/journey-shares\/([a-f0-9-]{36})$/)?.[1];
  if (id && request.method === 'DELETE') {
    await db.prepare('DELETE FROM journey_shares WHERE id = ? AND owner_id = ?').bind(id, account.id).run();
    return json({ ok: true });
  }
  throw new RequestError(404, 'Página não encontrada.');
}
