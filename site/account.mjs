const form = document.getElementById('account-form');
const status = document.getElementById('account-status');
const button = form.querySelector('button');
const mode = form.dataset.mode;

async function request(path, body) {
  const response = await fetch('./api/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  if (!response.headers.get('Content-Type')?.includes('application/json')) {
    throw new Error('As contas estão disponíveis no endereço oficial da Cloudflare.');
  }
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

if (!window.PublicKeyCredential?.parseCreationOptionsFromJSON || !PublicKeyCredential.parseRequestOptionsFromJSON) {
  status.textContent = 'Este navegador não oferece chaves de acesso. Use um navegador atualizado ou experimente sem conta.';
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  button.disabled = true;
  status.textContent = 'Preparando a chave de acesso…';
  try {
    const { id, options } = await request(mode + '/begin', { name: document.getElementById('account-name')?.value });
    status.textContent = 'Confirme no seu aparelho para continuar.';
    const credential = mode === 'register'
      ? await navigator.credentials.create({ publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(options) })
      : await navigator.credentials.get({ publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(options) });
    if (!credential) throw new Error('A confirmação foi cancelada.');
    await request(mode + '/verify', { id, credential: credential.toJSON() });
    const invite = sessionStorage.getItem('entredias-followup-invite');
    if (/^[a-f0-9]{64}$/.test(invite ?? '')) location.replace('acompanhamento.html#convite');
    else if (mode === 'register') location.replace('acompanhamento.html');
    else location.replace(new URLSearchParams(location.search).get('next') === 'jornada' ? 'app.html#jornada' : 'app.html');
  } catch (error) {
    status.textContent = error.name === 'NotAllowedError'
      ? 'A confirmação foi cancelada ou expirou. Tente novamente.' : error.message;
    button.disabled = false;
    button.focus();
  }
});

button.disabled = !window.PublicKeyCredential?.parseCreationOptionsFromJSON || !PublicKeyCredential.parseRequestOptionsFromJSON;
