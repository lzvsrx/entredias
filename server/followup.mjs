const MAX_DURATION = 24 * 60 * 60 * 1000;
const text = (value, max) => typeof value === 'string' && value.length <= max;
const uuid = value => typeof value === 'string' && /^[a-f0-9-]{36}$/.test(value);

function validProfile(value) {
  return value && text(value.conditions, 3000) && text(value.allergies, 1000)
    && text(value.needs, 1600) && text(value.emergency, 1200)
    && Array.isArray(value.team) && value.team.length <= 24
    && value.team.every(row => row && text(row.area, 100) && text(row.name, 140)
      && text(row.contact, 160) && text(row.role, 300) && row.area.trim() && row.name.trim())
    && Array.isArray(value.instructions) && value.instructions.length <= 40
    && value.instructions.every(row => row && text(row.activity, 120) && row.activity.trim()
      && text(row.when, 160) && text(row.details, 2000) && text(row.author, 140)
      && row.author.trim() && text(row.date, 10) && (!row.date || /^\d{4}-\d{2}-\d{2}$/.test(row.date)));
}

export async function handleFollowup(request, db, pathname, account, { body, hash, json, RequestError }) {
  const now = Date.now();
  const method = request.method;
  if (pathname === '/api/followup/invite' && method === 'POST') {
    const code = crypto.getRandomValues(new Uint8Array(32)).toHex();
    const expires = now + MAX_DURATION;
    await db.prepare(`
      INSERT INTO followup_access (owner_id, token_hash, expires) VALUES (?, ?, ?)
      ON CONFLICT(owner_id) DO UPDATE SET token_hash = excluded.token_hash,
        delegate_id = NULL, expires = excluded.expires
    `).bind(account.id, await hash(code), expires).run();
    return json({ code, expires });
  }
  if (pathname === '/api/followup/invite' && method === 'DELETE') {
    await db.prepare('DELETE FROM followup_access WHERE owner_id = ?').bind(account.id).run();
    return json({ ok: true });
  }
  if (pathname === '/api/followup/accept' && method === 'POST') {
    const { code } = await body(request);
    if (!text(code, 64) || !/^[a-f0-9]{64}$/.test(code)) throw new RequestError(400, 'Convite inválido.');
    const result = await db.prepare(`
      UPDATE followup_access SET delegate_id = ?
      WHERE token_hash = ? AND delegate_id IS NULL AND expires > ? AND owner_id != ?
      RETURNING owner_id
    `).bind(account.id, await hash(code), now, account.id).first();
    if (!result) throw new RequestError(404, 'Convite vencido, já utilizado ou da própria conta.');
    return json({ owner: result.owner_id });
  }
  if (pathname !== '/api/followup') throw new RequestError(404, 'Página não encontrada.');
  if (method === 'GET') {
    const owner = new URL(request.url).searchParams.get('owner') || account.id;
    if (!uuid(owner)) throw new RequestError(400, 'Cadastro inválido.');
    const record = await db.prepare(`
      SELECT a.display_name, f.document, f.revision, f.updated_at, f.editor_name, f.editor_role,
        i.expires, d.display_name AS delegate_name
      FROM accounts a
      LEFT JOIN followups f ON f.owner_id = a.id
      LEFT JOIN followup_access i ON i.owner_id = a.id AND i.expires > ?
      LEFT JOIN accounts d ON d.id = i.delegate_id
      WHERE a.id = ? AND (a.id = ? OR i.delegate_id = ?)
    `).bind(now, owner, account.id, account.id).first();
    if (!record) throw new RequestError(403, 'Este acesso ao acompanhamento expirou ou foi revogado.');
    const own = owner === account.id;
    return json({
      owner, own, name: record.display_name, revision: record.revision ?? 0,
      profile: JSON.parse(record.document),
      edited: record.updated_at ? { at: record.updated_at, name: record.editor_name, role: record.editor_role } : null,
      access: own && record.expires ? { expires: record.expires, name: record.delegate_name } : null,
    });
  }
  if (method === 'PUT') {
    const { owner, revision, profile } = await body(request, 128 * 1024);
    if (!uuid(owner) || !Number.isSafeInteger(revision) || revision < 0 || !validProfile(profile)) {
      throw new RequestError(400, 'Preencha a área e o nome de cada responsável e a atividade e autoria de cada orientação.');
    }
    const own = owner === account.id;
    const document = JSON.stringify(profile);
    const change = await db.prepare(`
      INSERT INTO followups (owner_id, document, revision, updated_at, editor_name, editor_role)
      SELECT ?, ?, 1, ?, ?, ? WHERE
        (? = ? OR EXISTS (
          SELECT 1 FROM followup_access WHERE owner_id = ? AND delegate_id = ? AND expires > ?
        ))
        AND (? = 0 OR EXISTS (SELECT 1 FROM followups WHERE owner_id = ?))
      ON CONFLICT(owner_id) DO UPDATE SET document = excluded.document,
        revision = followups.revision + 1, updated_at = excluded.updated_at,
        editor_name = excluded.editor_name, editor_role = excluded.editor_role
      WHERE followups.revision = ?
      RETURNING revision
    `).bind(owner, document, now, account.display_name, own ? 'owner' : 'delegate',
      owner, account.id, owner, account.id, now, revision, owner, revision).first();
    if (!change) throw new RequestError(409, 'O cadastro mudou em outra aba ou seu acesso terminou. Confira as alterações antes de recarregar.');
    return json({ ...change, edited: { at: now, name: account.display_name, role: own ? 'owner' : 'delegate' } });
  }
  throw new RequestError(404, 'Página não encontrada.');
}
