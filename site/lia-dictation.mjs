// Require on-device speech recognition. The browser handles microphone permission.
export function setupDictation({ button, field, status, help, onListening }) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition?.available || !('processLocally' in Recognition.prototype)) return () => {};
  const options = { langs: ['pt-BR'], processLocally: true, quality: 'dictation' };
  let recognition;
  let availability = 'unavailable';
  let preparing = false;

  function refreshButton() {
    button.hidden = availability === 'unavailable' && !recognition;
    button.disabled = preparing;
    button.textContent = recognition ? 'Parar ditado'
      : availability === 'available' ? 'Falar com a Lia' : 'Ativar ditado em português';
    if (!button.hidden) help.textContent = 'O ditado usa o microfone neste aparelho. Revise o texto antes de enviar.';
  }

  async function checkAvailability() {
    try {
      availability = await Recognition.available(options);
    } catch {
      availability = 'unavailable';
    }
    refreshButton();
  }

  function finish(ended) {
    if (recognition !== ended) return;
    recognition = undefined;
    onListening(false);
    refreshButton();
  }

  button.addEventListener('click', async () => {
    if (recognition) {
      recognition.stop();
      return;
    }
    if (availability !== 'available') {
      preparing = true;
      refreshButton();
      try {
        const installed = await Recognition.install(options);
        if (!installed) throw new Error();
        availability = 'available';
        status.textContent = 'Ditado disponível. Selecione Falar com a Lia quando quiser começar.';
      } catch {
        status.textContent = 'Não foi possível ativar o ditado local. Você pode digitar sua mensagem.';
      } finally {
        preparing = false;
        refreshButton();
      }
      return;
    }
    const active = new Recognition();
    active.lang = 'pt-BR';
    active.processLocally = true;
    active.quality = 'dictation';
    recognition = active;
    active.addEventListener('result', event => {
      if (recognition !== active) return;
      const text = Array.from(event.results, result => result[0].transcript.trim()).join(' ');
      if (!text) return;
      field.value = [field.value.trim(), text].filter(Boolean).join(' ').slice(0, field.maxLength);
      status.textContent = 'Confira o texto e selecione Enviar quando estiver pronto.';
      field.focus();
    });
    active.addEventListener('error', event => {
      if (recognition !== active) return;
      status.textContent = ['not-allowed', 'service-not-allowed'].includes(event.error)
        ? 'O navegador não liberou o ditado local. Você pode digitar sua mensagem.'
        : 'Não foi possível reconhecer a fala. Tente novamente ou digite.';
      finish(active);
    });
    active.addEventListener('end', () => {
      if (recognition !== active) return;
      if (status.textContent === 'Ouvindo…') status.textContent = 'Ditado encerrado.';
      finish(active);
    });
    try {
      status.textContent = 'Ouvindo…';
      onListening(true);
      active.start();
      refreshButton();
    } catch {
      status.textContent = 'Não foi possível iniciar o ditado local.';
      finish(active);
    }
  });
  checkAvailability();
  return () => {
    if (!recognition) return;
    const active = recognition;
    finish(active);
    active.abort();
    status.textContent = '';
  };
}
