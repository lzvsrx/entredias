const byId = id => document.getElementById(id);
const form = byId('followup-form');
const fields = ['conditions', 'allergies', 'needs', 'emergency'];
const inviteKey = 'entredias-followup-invite';
const tokenPattern = /^[a-f0-9]{64}$/;
const hash = location.hash.slice(1);
const atInvite = hash.startsWith('convite=');
let code = atInvite ? hash.slice(8) : '';
let owner = hash.startsWith('perfil=') ? hash.slice(7) : '';
let record;
let dirty = false;

if (atInvite && tokenPattern.test(code)) {
  sessionStorage.setItem(inviteKey, code);
  history.replaceState(null, '', location.pathname + '#convite');
} else if (hash === 'convite') {
  code = sessionStorage.getItem(inviteKey) ?? '';
}

const status = message => { byId('followup-status').textContent = message; };
const inviteStatus = message => { byId('invite-status').textContent = message; };

async function request(path, method = 'GET', value) {
  const response = await fetch('./api/' + path, {
    method, signal: AbortSignal.timeout(12000),
    ...(value ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) } : {}),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw Object.assign(new Error(result?.error || 'Não foi possível carregar o cadastro.'), { status: response.status });
  return result;
}

async function action(button, operation, report = status) {
  button.disabled = true;
  try {
    await operation();
  } catch (error) {
    report(error.message);
  } finally {
    button.disabled = false;
  }
}

function appendRow(type, values = {}, moveFocus = false) {
  const target = byId(type + '-entries');
  const limit = type === 'team' ? 24 : 40;
  if (target.children.length >= limit) {
    status('Você chegou ao limite de itens desta seção.');
    return;
  }
  const row = byId(type + '-template').content.firstElementChild.cloneNode(true);
  const inputs = [...row.querySelectorAll('[name]')];
  for (const field of inputs) field.value = values[field.name] ?? '';
  row.querySelector('button').addEventListener('click', () => {
    row.remove();
    dirty = true;
    byId('add-' + type).focus();
  });
  target.append(row);
  if (moveFocus) {
    dirty = true;
    inputs[0].focus();
  }
}

function renderEditor() {
  const edited = record.edited;
  byId('followup-edited').textContent = edited
    ? 'Última atualização por ' + edited.name + ' (' + (edited.role === 'delegate' ? 'conta convidada' : 'titular') + ') em ' + new Date(edited.at).toLocaleString('pt-BR')
    : '';
}

function renderAccess() {
  byId('revoke-invite').hidden = !record.access;
  inviteStatus(record.access
    ? (record.access.name ? 'Acesso de ' + record.access.name : 'Convite aguardando aceite')
      + ' até ' + new Date(record.access.expires).toLocaleString('pt-BR') + '.'
    : 'Nenhum convite ativo.');
}

async function loadProfile() {
  record = await request('followup' + (owner ? '?owner=' + encodeURIComponent(owner) : ''));
  const profile = record.profile ?? {};
  byId('followup-owner').textContent = record.own ? 'Seu cadastro de acompanhamento' : 'Acompanhamento compartilhado por ' + record.name;
  for (const field of fields) byId(field).value = profile[field] ?? '';
  for (const [type, rows] of [['team', profile.team], ['instruction', profile.instructions]]) {
    byId(type + '-entries').replaceChildren();
    for (const row of rows ?? []) appendRow(type, row);
  }
  byId('share-followup').hidden = !record.own;
  byId('followup-content').hidden = false;
  renderEditor();
  renderAccess();
  status('');
}

function readRows(type) {
  return [...byId(type + '-entries').children].map(row =>
    Object.fromEntries([...row.querySelectorAll('[name]')].map(field => [field.name, field.value.trim()])));
}

form.addEventListener('input', () => { dirty = true; });
addEventListener('beforeunload', event => {
  if (dirty) event.preventDefault();
});
byId('add-team').addEventListener('click', () => appendRow('team', {}, true));
byId('add-instruction').addEventListener('click', () => appendRow('instruction', {}, true));

form.addEventListener('submit', event => {
  event.preventDefault();
  action(event.submitter || form.querySelector('[type=submit], button.button'), async () => {
    const profile = {
      ...Object.fromEntries(fields.map(field => [field, byId(field).value.trim()])),
      team: readRows('team'),
      instructions: readRows('instruction'),
    };
    const snapshot = JSON.stringify(profile);
    const change = await request('followup', 'PUT', { owner: record.owner, revision: record.revision, profile });
    Object.assign(record, change);
    const latest = {
      ...Object.fromEntries(fields.map(field => [field, byId(field).value.trim()])),
      team: readRows('team'),
      instructions: readRows('instruction'),
    };
    dirty = JSON.stringify(latest) !== snapshot;
    renderEditor();
    status(dirty ? 'Cadastro salvo. Há alterações novas que ainda precisam ser salvas.' : 'Acompanhamento salvo.');
  });
});

byId('make-invite').addEventListener('click', event => {
  if (record.access && !confirm('Gerar outro convite encerra o acesso ou convite anterior. Continuar?')) return;
  action(event.currentTarget, async () => {
    const data = await request('followup/invite', 'POST');
    const link = new URL('acompanhamento.html', location.href);
    link.hash = 'convite=' + data.code;
    byId('invite-link').value = link.href;
    byId('invite-result').hidden = false;
    record.access = { expires: data.expires };
    renderAccess();
    byId('invite-link').focus();
  }, inviteStatus);
});

byId('revoke-invite').addEventListener('click', event => {
  action(event.currentTarget, async () => {
    await request('followup/invite', 'DELETE');
    record.access = null;
    byId('invite-link').value = '';
    byId('invite-result').hidden = true;
    renderAccess();
    byId('make-invite').focus();
  }, inviteStatus);
});

byId('copy-invite').addEventListener('click', event => {
  action(event.currentTarget, async () => {
    await navigator.clipboard.writeText(byId('invite-link').value);
    inviteStatus('Link copiado. Envie em particular.');
  }, inviteStatus);
});

byId('accept-invite').addEventListener('click', event => {
  action(event.currentTarget, async () => {
    const accepted = await request('followup/accept', 'POST', { code });
    owner = accepted.owner;
    code = '';
    sessionStorage.removeItem(inviteKey);
    history.replaceState(null, '', location.pathname + '#perfil=' + owner);
    byId('followup-invited').hidden = true;
    await loadProfile();
  });
});

byId('switch-account').addEventListener('click', event => {
  action(event.currentTarget, async () => {
    await request('logout', 'POST');
    location.replace('login.html');
  });
});

byId('discard-invite').addEventListener('click', event => {
  action(event.currentTarget, async () => {
    code = '';
    sessionStorage.removeItem(inviteKey);
    history.replaceState(null, '', location.pathname);
    byId('followup-invited').hidden = true;
    await loadProfile();
  });
});

try {
  if ((atInvite || hash === 'convite') && !tokenPattern.test(code)) {
    status('Este convite é inválido. Peça um novo link à pessoa que compartilhou.');
  } else if (tokenPattern.test(code)) {
    const { account } = await request('session');
    byId('followup-login').hidden = Boolean(account);
    byId('followup-invited').hidden = !account;
    status(account ? 'Você está na conta de ' + account.name + '.' : '');
  } else {
    await loadProfile();
  }
} catch (error) {
  if (error.status === 401) {
    byId('followup-login').hidden = false;
    status('');
  } else status(error.message);
}
