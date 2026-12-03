const byId = id => document.getElementById(id);
const form = byId('key-form');
const list = byId('key-list');
const status = byId('key-status');
const submit = form.querySelector('button');
const supportsPasskeys = Boolean(window.PublicKeyCredential?.parseCreationOptionsFromJSON
  && PublicKeyCredential.parseRequestOptionsFromJSON);
let request;
let keys = [];
let busy = false;

function showKeys() {
  list.replaceChildren();
  for (const key of keys) {
    const row = document.createElement('li');
    row.className = 'row spread';
    const label = document.createElement('span');
    label.textContent = key.label;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Remover';
    button.setAttribute('aria-label', 'Remover ' + key.label);
    button.disabled = busy || keys.length < 2 || !supportsPasskeys;
    button.addEventListener('click', () => {
      if (confirm('Remover esta chave e encerrar as outras sessões da conta?')) {
        manageKey({ operation: 'remove', target: key.id });
      }
    });
    row.append(label, button);
    list.append(row);
  }
  submit.disabled = busy || !supportsPasskeys || !keys.length || keys.length >= 5;
}

export async function loadKeys(accountRequest) {
  if (busy) return;
  request = accountRequest;
  busy = true;
  showKeys();
  try {
    ({ keys } = await request('keys'));
    status.textContent = supportsPasskeys ? '' : 'Use um navegador com suporte a chaves de acesso para gerenciá-las.';
  } catch (error) {
    status.textContent = error.status ? error.message : 'Não foi possível carregar as chaves. Tente de novo.';
  } finally {
    busy = false;
    showKeys();
  }
}

async function manageKey(input) {
  if (busy || !request || !supportsPasskeys) return;
  const adding = input.operation === 'add';
  busy = true;
  showKeys();
  status.textContent = adding ? 'Confirme com uma chave cadastrada.' : 'Confirme com uma chave que vai permanecer na conta.';
  try {
    const confirmation = await request('keys/confirm', 'POST', input);
    const current = await navigator.credentials.get({
      publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(confirmation.options),
    });
    if (!current) throw new Error('A confirmação foi cancelada.');
    const authorized = await request('keys/authorize', 'POST', { id: confirmation.id, credential: current.toJSON() });
    if (adding) {
      status.textContent = 'Escolha onde quer guardar a nova chave.';
      const created = await navigator.credentials.create({
        publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(authorized.options),
      });
      if (!created) throw new Error('A criação foi cancelada.');
      ({ keys } = await request('keys/finish', 'POST', { id: authorized.id, credential: created.toJSON() }));
      form.reset();
    } else {
      ({ keys } = authorized);
    }
    status.textContent = adding ? 'Chave de reserva cadastrada.' : 'Chave removida. As outras sessões foram encerradas.';
  } catch (error) {
    if (error.name === 'NotAllowedError') {
      status.textContent = 'A confirmação foi cancelada ou expirou.';
    } else if (error.name === 'InvalidStateError') {
      status.textContent = 'A chave já está cadastrada. Escolha outro aparelho ou chave de segurança.';
    } else {
      status.textContent = error.status ? error.message : 'Não foi possível gerenciar a chave. Tente de novo.';
    }
  } finally {
    busy = false;
    showKeys();
    (adding && !submit.disabled ? submit : byId('key-settings').querySelector('summary')).focus();
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  manageKey({ operation: 'add', label: byId('key-label').value });
});
