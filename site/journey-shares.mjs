const byId = id => document.getElementById(id);
const formatTime = value => new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export function setupJourneyShares({ accountRequest, journey, element }) {
  const management = byId('journey-shares');
  const list = byId('journey-shares-list');
  const refreshButton = byId('journey-shares-refresh');
  const status = byId('journey-shares-status');
  const shareForm = byId('journey-share-open');
  const token = byId('journey-share-token');
  const received = byId('journey-received');
  const shareButton = byId('report-share-journey');
  const shareResult = byId('report-share-result');
  let viewVersion = 0;
  let shareVersion = 0;
  let expiryTimer;

  management.hidden = false;

  function clearCode() {
    shareVersion++;
    shareResult.hidden = true;
    byId('report-share-code').value = '';
    byId('report-share-expiry').textContent = '';
    byId('report-share-status').textContent = '';
  }

  function closeReceived() {
    viewVersion++;
    clearTimeout(expiryTimer);
    received.hidden = true;
    byId('journey-received-records').replaceChildren();
    token.value = '';
  }

  async function refresh() {
    refreshButton.disabled = true;
    try {
      const { shares } = await accountRequest('journey-shares');
      list.replaceChildren();
      for (const share of shares) {
        const row = element('li', '');
        const revoke = element('button', 'Revogar acesso');
        revoke.type = 'button';
        revoke.addEventListener('click', async () => {
          revoke.disabled = true;
          try {
            await accountRequest('journey-shares/' + share.id, 'DELETE');
            await refresh();
            status.textContent = 'Acesso revogado.';
            refreshButton.focus();
          } catch {
            status.textContent = 'Não foi possível revogar o acesso. Tente novamente.';
            revoke.disabled = false;
          }
        });
        row.append(
          element('h4', 'Criado em ' + formatTime(share.created_at)),
          element('p', 'Expira em ' + formatTime(share.expires_at)
            + (share.opened_at ? '\nÚltima abertura em ' + formatTime(share.opened_at) : '\nAguardando abertura')),
          revoke,
        );
        list.append(row);
      }
      if (!list.children.length) list.append(element('li', 'Nenhum compartilhamento ativo encontrado.'));
    } catch {
      status.textContent = 'Não foi possível consultar os compartilhamentos.';
    } finally {
      refreshButton.disabled = false;
    }
  }

  refreshButton.addEventListener('click', () => {
    status.textContent = '';
    refresh();
  });

  shareButton.addEventListener('click', async () => {
    const records = journey.selectedRecords();
    if (records.length < 1 || records.length > 20) {
      byId('report-share-status').textContent = 'Selecione de 1 a 20 registros da jornada para compartilhar.';
      return;
    }
    if (!confirm('Criar uma cópia dos registros marcados da jornada para leitura por uma conta convidada por até 24 horas?')) return;
    clearCode();
    const version = shareVersion;
    shareButton.disabled = true;
    try {
      const { code, expires } = await accountRequest('journey-shares', 'POST', { records });
      if (version !== shareVersion) {
        // Keep the user informed if a request completed as the preview changed.
        if (location.hash === '#resumo') byId('report-share-status').textContent = 'O código foi criado antes de a prévia mudar. Revogue-o em Jornada se não for usar.';
        return;
      }
      const field = byId('report-share-code');
      field.value = code;
      byId('report-share-expiry').textContent = 'Expira em ' + formatTime(expires)
        + '. Envie o código à pessoa escolhida. Ela pode abri-lo no EntreDias com a própria conta.';
      shareResult.hidden = false;
      field.focus();
      field.select();
    } catch (error) {
      if (version === shareVersion) byId('report-share-status').textContent = error.status ? error.message : 'Não foi possível criar o código.';
    } finally {
      shareButton.disabled = false;
    }
  });

  shareForm.addEventListener('submit', async event => {
    event.preventDefault();
    const code = token.value.trim().toLowerCase();
    closeReceived();
    const version = viewVersion;
    const submit = shareForm.querySelector('button');
    submit.disabled = true;
    try {
      const { records, expires } = await accountRequest('journey-shares/open', 'POST', { code });
      if (version !== viewVersion) return;
      const recordsList = byId('journey-received-records');
      for (const record of records) {
        const row = element('li', '');
        row.append(element('h4', record.title), element('p', journey.summary(record)));
        recordsList.append(row);
      }
      received.hidden = false;
      status.textContent = 'Registros disponíveis até ' + formatTime(expires) + '.';
      expiryTimer = setTimeout(() => {
        closeReceived();
        status.textContent = 'O compartilhamento expirou.';
      }, Math.max(expires - Date.now(), 0));
      byId('journey-received-close').focus();
    } catch (error) {
      if (version === viewVersion) {
        token.value = code;
        status.textContent = error.status ? error.message : 'Não foi possível abrir os registros.';
        token.focus();
      }
    } finally {
      submit.disabled = false;
    }
  });
  byId('journey-received-close').addEventListener('click', () => {
    closeReceived();
    status.textContent = 'Registros recebidos fechados.';
    token.focus();
  });
  function reset() {
    closeReceived();
    clearCode();
    list.replaceChildren();
    status.textContent = '';
  }
  addEventListener('hashchange', reset);
  addEventListener('pagehide', reset);
  return { clearCode, reset };
}
