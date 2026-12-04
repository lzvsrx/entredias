import { respond } from './assistant.mjs';
import { careSources, guides } from './care-guide.mjs';
import { sourceInstitution } from './health-sources.mjs';
import { setupDictation } from './lia-dictation.mjs';
import { setupJourney } from './journey.mjs';
import { setupJourneyShares } from './journey-shares.mjs';
import { validJourney } from './journey-data.mjs';

const byId = id => document.getElementById(id);
const key = 'entredias-v1';
const planFields = ['care-topic', 'care-goal', 'care-team', 'care-instructions', 'care-questions', 'care-access', 'care-next', 'care-review'];
const healthCardFields = ['care-medications', 'care-allergies', 'care-contact'];
const allCareFields = [...planFields, ...healthCardFields];
const settings = ['large', 'contrast', 'extra-spacing', 'simple'];
const weekdayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const dayInputs = [...byId('task-days').querySelectorAll('input')];
let editingTask = null;
let editingNote = null;
const emptyState = () => ({ tasks: [], notes: [], plan: {}, journey: [], large: false, contrast: false });
const sections = {
  inicio: 'Visão geral', assistente: 'Assistente', rotina: 'Minha rotina',
  diario: 'Diário de saúde', consulta: 'Meu plano de cuidado', acessibilidade: 'Acessibilidade',
  biblioteca: 'Biblioteca de saúde', resumo: 'Resumo para consulta', jornada: 'Minha jornada de cuidado',
};
let storageIssue = false;
let state = emptyState();
let account = null;
let pending = null;
let saving = false;
let blocked = false;
let lockingAccount = false;
const localMode = new URLSearchParams(location.search).has('local');

async function accountRequest(path, method = 'GET', payload) {
  const response = await fetch('./api/' + path, {
    method,
    signal: AbortSignal.timeout(12000),
    ...(payload ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) } : {}),
  });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.error), { status: response.status });
  return data;
}

if (!localMode) {
  try {
    account = (await accountRequest('session')).account;
    if (!account) location.replace(location.hash === '#jornada' ? 'login.html?next=jornada' : 'login.html');
    else if (account.data) state = { ...state, ...account.data };
  } catch {
    storageIssue = true;
  }
  if (!account) {
    // Keep the private workspace closed when the account check cannot complete.
    document.querySelectorAll('.view, .sidebar nav, .top, .account-strip').forEach(item => { item.hidden = true; });
    const message = document.createElement('p');
    message.textContent = storageIssue ? 'Não foi possível acessar a conta.' : 'Abrindo a página de entrada…';
    const demo = document.createElement('a');
    demo.href = 'app.html?local=1';
    demo.textContent = 'Experimentar sem conta';
    byId('status').append(message, demo);
  }
}

function readLocal() {
  const stored = JSON.parse(localStorage.getItem(key));
  return stored && Array.isArray(stored.tasks) && Array.isArray(stored.notes) ? stored : null;
}

if (localMode) {
  try {
    const stored = readLocal();
    if (stored) state = { ...state, ...stored };
  } catch {
    storageIssue = true;
  }
}
if (!validJourney(state.journey)) state.journey = [];
const workspaceAvailable = localMode || Boolean(account);
let context = null;
let speechVoice;
let activeSpeech;
let lastAnswer = '';
let currentDay = '';
let liaReaction = 'ready';
let dictating = false;
let speakingForLia = false;
const liaGreeting = byId('messages').textContent.trim();
const liaStates = {
  ready: 'Pronta para conversar',
  replied: 'Resposta disponível',
  action: 'Próximo passo sugerido',
  urgent: 'Orientação de urgência',
  listening: 'Ouvindo sua mensagem',
  speaking: 'Lendo a resposta',
};

function renderLia() {
  const reaction = dictating ? 'listening' : speakingForLia ? 'speaking' : liaReaction;
  byId('lia-profile').dataset.state = reaction;
  byId('lia-state').textContent = liaStates[reaction];
}

const stopDictation = setupDictation({
  button: byId('dictate'), field: byId('question'),
  status: byId('dictation-status'), help: byId('dictation-help'),
  onListening(listening) {
    if (listening) stopSpeech();
    dictating = listening;
    renderLia();
  },
});

function announce(message) {
  byId('status').textContent = message;
}

async function sync() {
  if (saving || !pending || blocked) return;
  saving = true;
  byId('sync-retry').hidden = true;
  announce('Salvando na sua conta…');
  try {
    while (pending) {
      const current = pending;
      const result = await accountRequest('records', 'PUT', { revision: account.revision, data: current.data, eraseShares: current.eraseShares });
      account.revision = result.revision;
      account.data = current.data;
      if (current === pending) {
        pending = null;
        announce(current.message);
      }
    }
  } catch (error) {
    blocked = error.status === 401 || error.status === 409;
    announce(error.status ? error.message : 'O registro ainda não foi salvo. Verifique a conexão e tente novamente.');
    byId('sync-retry').hidden = blocked;
  } finally {
    saving = false;
  }
}

function save(message, eraseShares = false) {
  clearReport();
  if (account) {
    pending = { data: structuredClone(state), message, eraseShares: eraseShares || pending?.eraseShares };
    if (!blocked) sync();
    else announce('A sincronização foi interrompida. Baixe o diário e o plano antes de sair desta página.');
    return;
  }
  try {
    localStorage.setItem(key, JSON.stringify(state));
    announce(message);
  } catch {
    announce('O navegador bloqueou o armazenamento. As alterações ficam disponíveis enquanto esta página estiver aberta.');
  }
}

if (account) {
  byId('account-label').textContent = 'Conta de ' + account.name;
  byId('account-login').hidden = true;
  byId('account-logout').hidden = false;
  byId('followup-nav').hidden = false;
  byId('delete-account').hidden = false;
  const keySettings = byId('key-settings');
  keySettings.hidden = false;
  keySettings.addEventListener('toggle', () => {
    if (!keySettings.open) return;
    import('./passkey-settings.mjs').then(({ loadKeys }) => loadKeys(accountRequest)).catch(() => {
      byId('key-status').textContent = 'Não foi possível abrir as chaves. Feche e abra esta seção para tentar de novo.';
    });
  });
  byId('account-storage').textContent = 'Sua lista, sua jornada, seu diário e seu plano são salvos na sua conta. Use dados fictícios durante os testes públicos.';
  try {
    byId('import-local').hidden = Boolean(account.data) || !readLocal();
  } catch {
    byId('import-local').hidden = true;
  }
  addEventListener('beforeunload', event => {
    if (pending) event.preventDefault();
  });
  byId('sync-retry').addEventListener('click', sync);
  byId('account-logout').addEventListener('click', async () => {
    if (lockingAccount) return;
    if (saving) {
      announce('Aguarde o salvamento antes de sair.');
      return;
    }
    if (pending && !confirm('Há alterações pendentes. Quer sair sem salvá-las?')) return;
    lockingAccount = true;
    try {
      await accountRequest('logout', 'POST');
      pending = null;
      location.replace('login.html');
    } catch {
      announce('Não foi possível sair. Tente novamente.');
      lockingAccount = false;
    }
  });
  byId('delete-account').addEventListener('click', async () => {
    if (lockingAccount || saving || !confirm('Excluir sua conta e todos os registros salvos nela?')) return;
    lockingAccount = true;
    try {
      await accountRequest('account', 'DELETE');
      pending = null;
      location.replace('./');
    } catch {
      announce('Não foi possível excluir a conta. Tente novamente.');
      lockingAccount = false;
    }
  });
  byId('import-local').addEventListener('click', () => {
    if (account.data || pending || !confirm('Copiar os dados deste navegador para a sua conta?')) return;
    try {
      const data = readLocal();
      if (!data) return;
      state = { ...emptyState(), ...data };
      if (!validJourney(state.journey)) state.journey = [];
      journey.reset();
      journey.render();
      applySettings();
      renderTasks();
      renderNotes();
      renderPlan();
      byId('import-local').hidden = true;
      save('Dados copiados para sua conta.');
    } catch {
      announce('Não foi possível ler os dados deste navegador.');
    }
  });
}

function dayKey(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-');
}

function element(tag, value) {
  const item = document.createElement(tag);
  item.textContent = value;
  return item;
}

const libraryNames = {
  condition: 'Tema de saúde',
  protocol: 'Protocolo do SUS',
  specialty: 'Especialidade médica',
  area: 'Área de atuação médica',
  guide: 'Guia de saúde ou serviço',
  'condition-guide': 'Ficha por condição',
};
const normalizeSearch = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
let libraryIndex;
let internationalIndex;
let internationalDate;
const medlineplus = 'https://medlineplus.gov';
const languageNames = { en: 'Inglês', es: 'Espanhol' };
let libraryLoading = false;
let libraryQuestion = null;
let matches = [];
let displayed = 0;

function medlineLink(path, lang, title) {
  const link = element('a', languageNames[lang]);
  link.href = medlineplus + path;
  link.hreflang = lang;
  link.setAttribute('aria-label', 'MedlinePlus em ' + languageNames[lang].toLowerCase() + ' · ' + title);
  return link;
}

function showMoreLibraryEntries(openGuide = false) {
  const list = byId('library-results');
  const next = matches.slice(displayed, displayed + 15);
  for (const entry of next) {
    if (entry.category === 'international') {
      const row = element('li', '');
      const heading = element('h3', entry.title);
      heading.lang = entry.lang;
      row.append(heading);
      if (entry.alternateTitle) {
        const alternate = element('p', entry.alternateTitle);
        alternate.lang = entry.alternateLang;
        row.append(alternate);
      }
      const links = element('div', '');
      links.className = 'entry-actions';
      links.append(medlineLink(entry.path, entry.lang, entry.title));
      if (entry.alternatePath) links.append(medlineLink(entry.alternatePath, entry.alternateLang, entry.alternateTitle));
      row.append(element('p', 'MedlinePlus · Biblioteca Nacional de Medicina dos EUA'), links);
      list.append(row);
      continue;
    }
    if (entry.category === 'condition-guide') {
      const details = element('details', '');
      details.className = 'condition-guide';
      details.open = openGuide;
      const summary = element('summary', entry.title);
      details.append(summary);
      for (const [heading, content] of [
        ['Equipe que pode acompanhar', entry.team],
        ['Opções de cuidado descritas nas fontes', entry.options],
        ['Como o acompanhamento pode acontecer', entry.course],
        ['Pergunta para levar à consulta', entry.question],
      ]) {
        if (content) details.append(element('h3', heading), element('p', content));
      }
      if (entry.treatment) {
        const list = element('ul', '');
        list.className = 'treatment-options';
        for (const [name, description] of entry.treatment.options) {
          const item = element('li', '');
          item.append(element('h4', name), element('p', description));
          list.append(item);
        }
        const treatmentSource = element('a', entry.treatment.source[0]);
        treatmentSource.href = entry.treatment.source[1];
        const credit = element('p', 'Fonte do detalhamento · ');
        credit.className = 'source-credit';
        credit.append(treatmentSource);
        details.append(
          element('h3', 'Medicamentos e outros métodos de cuidado'), list,
          element('h3', 'Produtos e recursos usados'), element('p', entry.treatment.products),
          element('h3', 'Como a equipe acompanha'), element('p', entry.treatment.followup),
          credit,
        );
      }
      const source = element('a', entry.source[0]);
      source.href = entry.source[1];
      const credit = element('p', 'Fonte da ficha · ');
      credit.className = 'source-credit';
      credit.append(source);
      details.append(credit);
      if (entry.internationalTopic) {
        const international = element('div', '');
        international.className = 'entry-actions';
        international.append(
          element('span', 'MedlinePlus dos EUA'),
          medlineLink('/spanish/' + entry.internationalTopic, 'es', entry.title),
          medlineLink('/' + entry.internationalTopic, 'en', entry.title),
        );
        details.append(international);
      }
      if (entry.internationalSource) {
        const otherSource = element('a', entry.internationalSource[0]);
        otherSource.href = entry.internationalSource[1];
        otherSource.hreflang = 'en';
        details.append(otherSource);
      }
      const row = element('li', '');
      row.append(details);
      list.append(row);
      continue;
    }
    const link = element('a', entry.category === 'specialty' || entry.category === 'area'
      ? 'Consultar a lista do CFM (PDF)' : 'Abrir fonte');
    link.href = entry.url;
    link.setAttribute('aria-label', link.textContent + ' — ' + entry.title);
    const row = element('li', '');
    row.append(element('h3', entry.title), element('p', libraryNames[entry.category] + ' · ' + sourceInstitution(entry.url)), link);
    list.append(row);
  }
  displayed += next.length;
  byId('library-more').hidden = displayed >= matches.length;
  byId('library-count').textContent = matches.length
    ? displayed + ' de ' + matches.length + ' resultados.'
    : 'Nenhum resultado no índice local. Consulte as fontes abaixo para ampliar a busca.';
}

async function searchLibrary() {
  if (!libraryIndex) {
    if (libraryLoading) return;
    libraryLoading = true;
    byId('library-count').textContent = 'Carregando a biblioteca…';
    try {
      const [{ entries }, { conditionGuides }, { treatmentGuides }] = await Promise.all([
        import('./library-data.mjs'), import('./condition-guides.mjs'), import('./treatment-guides.mjs'),
      ]);
      const guides = conditionGuides.map(entry => ({
        ...entry, category: 'condition-guide', treatment: treatmentGuides[entry.internationalTopic],
      }));
      libraryIndex = [...guides, ...careSources, ...entries].map(entry => ({
        ...entry,
        index: normalizeSearch([
          entry.title, entry.terms, entry.team, entry.treatment?.products,
          ...(entry.treatment?.options.flat() ?? []),
        ].filter(Boolean).join(' ')),
      }));
    } catch {
      byId('library-count').textContent = 'O índice não carregou. Recarregue a página ou consulte as fontes abaixo.';
      return;
    } finally {
      libraryLoading = false;
    }
  }
  if (byId('library-category').value === 'international' && !internationalIndex) {
    if (libraryLoading) return;
    libraryLoading = true;
    byId('library-count').textContent = 'Carregando o índice do MedlinePlus…';
    byId('library-results').replaceChildren();
    byId('library-more').hidden = true;
    try {
      const { internationalCatalog } = await import('./international-topics.mjs');
      internationalDate = internationalCatalog.date;
      internationalIndex = internationalCatalog.topics.map(([title, path, lang, alternateTitle, alternatePath, alternateLang, terms]) => ({
        title, path, lang, alternateTitle, alternatePath, alternateLang,
        category: 'international', index: normalizeSearch([title, alternateTitle, terms].filter(Boolean).join(' ')),
      }));
    } catch {
      if (byId('library-category').value === 'international') {
        byId('library-count').textContent = 'O índice internacional não carregou. Use os links na seção Fontes internacionais.';
        return;
      }
    } finally {
      libraryLoading = false;
    }
  }
  let openGuide = false;
  if (libraryQuestion) {
    const question = ' ' + normalizeSearch(libraryQuestion).replace(/[^a-z0-9]+/g, ' ') + ' ';
    const found = libraryIndex.filter(entry => entry.category === 'condition-guide' && entry.terms.split('|')
      .some(term => question.includes(' ' + normalizeSearch(term) + ' ')));
    const match = found.length === 1 ? found[0] : null;
    openGuide = Boolean(match);
    byId('library-query').value = match?.title ?? '';
    byId('library-category').value = match ? 'condition-guide' : '';
    libraryQuestion = null;
  }
  const tokens = normalizeSearch(byId('library-query').value).match(/[\p{L}\p{N}]+/gu) ?? [];
  const category = byId('library-category').value;
  const world = category === 'international';
  const worldNote = byId('world-note');
  worldNote.hidden = !world;
  if (world) {
    worldNote.textContent = 'Catálogo MedlinePlus.gov (EUA), atualizado em ' + formatDay(internationalDate) + '. Os artigos abrem no idioma indicado.';
  }
  const chosenIndex = world ? internationalIndex : libraryIndex;
  matches = chosenIndex.filter(entry => (!category || entry.category === category
    || (category === 'treatments' && entry.treatment))
    && tokens.every(token => entry.index.includes(token)));
  displayed = 0;
  byId('library-results').replaceChildren();
  showMoreLibraryEntries(openGuide);
}

byId('library-form').addEventListener('submit', event => {
  event.preventDefault();
  searchLibrary();
});
byId('library-category').addEventListener('change', searchLibrary);
byId('library-more').addEventListener('click', () => {
  const firstIndex = displayed;
  showMoreLibraryEntries();
  byId('library-results').children[firstIndex]?.querySelector('summary, a').focus();
});

function removeButton(label, remove) {
  const button = element('button', 'Excluir');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.addEventListener('click', remove);
  return button;
}

function showSection(moveFocus = false) {
  const hash = location.hash.slice(1);
  if (hash === 'main') return;
  const international = hash === 'biblioteca-internacional';
  const treatments = hash === 'biblioteca-tratamentos';
  const active = international || treatments ? 'biblioteca' : Object.hasOwn(sections, hash) ? hash : 'inicio';
  for (const name of Object.keys(sections)) byId(name).hidden = name !== active;
  if (international || treatments) {
    byId('library-category').value = international ? 'international' : 'treatments';
    searchLibrary();
  } else if (active === 'biblioteca' && (!libraryIndex || libraryQuestion)) searchLibrary();
  if (active === 'rotina' && account) showCareInstructions();

  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === '#' + (active === 'resumo' ? 'consulta' : active)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.title = active === 'inicio' ? 'EntreDias | Seu espaço de cuidado' : sections[active] + ' | EntreDias';
  if (moveFocus) {
    const heading = byId(active).querySelector('h1');
    heading.tabIndex = -1;
    heading.focus();
  }
}

function tasksForToday() {
  const weekday = new Date().getDay();
  return state.tasks.filter(task => !task.days || task.days.includes(weekday));
}

function editButton(label, edit) {
  const button = element('button', 'Editar');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.addEventListener('click', edit);
  return button;
}

async function showCareInstructions() {
  byId('prescribed-section').hidden = false;
  const message = byId('prescribed-status');
  const list = byId('prescribed-items');
  message.textContent = 'Carregando orientações…';
  try {
    const { profile } = await accountRequest('followup');
    const rows = (profile?.instructions ?? []).map(item => {
      const row = element('li', '');
      const parts = [item.when && 'Quando: ' + item.when, item.details,
        'Quem orientou: ' + item.author, item.date && 'Data: ' + formatDay(item.date)];
      row.append(element('h3', item.activity), element('p', parts.filter(Boolean).join('\n')));
      return row;
    });
    list.replaceChildren(...rows);
    message.textContent = rows.length ? '' : 'Nenhuma orientação registrada no acompanhamento.';
  } catch {
    list.replaceChildren();
    message.textContent = 'Não foi possível consultar as orientações agora.';
  }
}

function renderTasks() {
  const list = byId('tasks');
  const others = byId('other-tasks');
  list.replaceChildren();
  others.replaceChildren();
  const today = new Set(tasksForToday());
  const sorted = [...state.tasks].sort((a, b) => (a.hour || '24:00').localeCompare(b.hour || '24:00'));
  for (const task of sorted) {
    const row = element('li', '');
    row.className = 'row spread';
    const label = element('label', '');
    const shownToday = today.has(task);
    if (shownToday) {
      const done = document.createElement('input');
      done.type = 'checkbox';
      done.checked = task.completedOn === currentDay;
      done.addEventListener('change', () => {
        task.completedOn = done.checked ? currentDay : null;
        save(done.checked ? 'Cuidado concluído hoje.' : 'Cuidado reaberto.');
        renderOverview();
      });
      label.append(done);
    }
    const days = !task.days || task.days.length === 7 ? 'Todos os dias' : task.days.map(day => weekdayNames[day]).join(', ');
    label.append(document.createTextNode([task.name, task.hour, task.reminder ? 'Lembrete' : '', shownToday ? '' : days].filter(Boolean).join(' · ')));
    const actions = element('div', '');
    actions.className = 'entry-actions';
    actions.append(editButton('Editar ' + task.name, () => startTaskEdit(task)), removeButton('Excluir ' + task.name, () => {
      if (editingTask === task) resetTaskForm();
      state.tasks = state.tasks.filter(item => item !== task);
      save('Cuidado excluído.');
      renderTasks();
      byId('task').focus();
    }));
    row.append(label, actions);
    (shownToday ? list : others).append(row);
  }
  if (!list.children.length) list.append(element('li', 'Nenhum cuidado programado para hoje.'));
  if (!others.children.length) others.append(element('li', 'Nenhum cuidado exclusivo dos outros dias.'));
  renderOverview();
}

let visibleReminders = '';

function renderReminders() {
  const now = new Date();
  const time = [now.getHours(), now.getMinutes()].map(value => String(value).padStart(2, '0')).join(':');
  const due = tasksForToday().filter(task => task.reminder && task.hour && task.hour <= time
    && task.completedOn !== currentDay).sort((a, b) => a.hour.localeCompare(b.hour));
  const labels = due.map(task => task.hour + ' · ' + task.name);
  const signature = JSON.stringify(labels);
  if (signature === visibleReminders) return;
  visibleReminders = signature;
  byId('routine-alert').hidden = !labels.length;
  byId('routine-alert-status').textContent = labels.length === 1
    ? 'Um cuidado chegou ao horário previsto.'
    : labels.length ? labels.length + ' cuidados chegaram ao horário previsto.' : '';
  byId('routine-alert-items').replaceChildren(...labels.map(label => element('li', label)));
}

function renderOverview() {
  const today = tasksForToday();
  renderReminders();
  const done = today.filter(task => task.completedOn === currentDay).length;
  const progress = byId('today-progress');
  progress.hidden = today.length === 0;
  progress.max = today.length || 1;
  progress.value = done;
  byId('overview').textContent = today.length
    ? done + ' de ' + today.length + ' concluídos.'
    : 'Nenhum cuidado programado para hoje.';
}

const formatDay = value => value ? value.split('-').reverse().join('/') : '';

function noteDetails(note) {
  return [
    note.occurred && 'Dia: ' + formatDay(note.occurred),
    note.mood && 'Como me senti: ' + note.mood,
    note.text,
    note.impact && 'Como afetou meu dia: ' + note.impact,
  ].filter(Boolean).join('\n');
}

function renderNotes() {
  const list = byId('notes');
  list.replaceChildren();
  for (const note of state.notes) {
    const row = element('li', '');
    const title = element('h3', note.condition || 'Anotação');
    const time = element('time', new Date(note.date).toLocaleString('pt-BR'));
    time.dateTime = note.date;
    const actions = element('div', '');
    actions.className = 'entry-actions';
    actions.append(editButton('Editar anotação de ' + time.textContent, () => startNoteEdit(note)),
      removeButton('Excluir anotação de ' + time.textContent, () => {
        if (!confirm('Excluir esta anotação?')) return;
        if (editingNote === note) resetNoteForm();
        state.notes = state.notes.filter(item => item !== note);
        save('Anotação excluída.');
        renderNotes();
        byId('note').focus();
      }));
    row.append(title, time, element('p', noteDetails(note)), actions);
    list.append(row);
  }
  if (!state.notes.length) list.append(element('li', 'Suas anotações aparecerão aqui.'));
  byId('download').disabled = !state.notes.length;
}

function applySettings() {
  for (const setting of settings) {
    byId(setting).checked = Boolean(state[setting]);
    document.documentElement.classList.toggle(setting, Boolean(state[setting]));
  }
}

function updateDate() {
  const date = new Date();
  if (dayKey(date) === currentDay) return;
  currentDay = dayKey(date);
  const today = byId('today');
  today.dateTime = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  today.textContent = date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  renderTasks();
}

function ask(message) {
  const question = message.trim();
  if (!question) return;
  stopDictation();
  stopSpeech();
  const result = respond(question, context, Boolean(state.simple));
  context = result.context ?? null;
  lastAnswer = result.answer;
  const user = element('p', 'Você: ' + question);
  user.className = 'question';
  const reply = element('p', 'Lia: ' + result.answer);
  reply.className = 'reply';
  if (result.section || result.emergency) {
    const label = result.emergency ? 'Ligar para o SAMU 192'
      : result.draft ? 'Abrir rascunho no diário' : 'Abrir ' + sections[result.section];
    const link = element('a', label);
    link.className = 'reply-action';
    link.href = result.emergency ? 'tel:192' : '#' + result.section;
    if (result.section === 'biblioteca') link.addEventListener('click', () => {
      libraryQuestion = question;
    });
    if (result.journeyType) link.addEventListener('click', () => {
      addEventListener('hashchange', () => journey.openEntry(undefined, result.journeyType), { once: true });
    });
    if (result.guide) link.addEventListener('click', () => {
      byId('care-topic').value = result.guide;
      renderGuide();
      openGuide(true);
    });
    if (result.draft) link.addEventListener('click', () => {
      const occupied = editingNote || Object.values(noteFields).some(id => byId(id).value.trim());
      if (!occupied) byId('note').value = result.draft;
      byId('note-draft-status').textContent = occupied
        ? 'Já há uma anotação aberta. O conteúdo do diário foi preservado.'
        : 'Rascunho da conversa. Revise o texto antes de salvar.';
      byId('note-draft-status').hidden = false;
    });
    reply.append(document.createElement('br'), link);
    if (result.section === 'consulta') {
      const summary = element('a', 'Montar resumo para consulta');
      summary.className = 'reply-action';
      summary.href = '#resumo';
      reply.append(document.createElement('br'), summary);
    }
  }
  if (result.sources?.length) {
    const credits = element('span', 'Leituras relacionadas');
    credits.className = 'reply-sources';
    for (const [label, url] of result.sources) {
      const source = element('a', label);
      source.href = url;
      credits.append(source);
    }
    reply.append(credits);
  }
  const log = byId('messages');
  log.append(user, reply);
  log.scrollTop = log.scrollHeight;
  byId('read').hidden = !speechVoice;
  byId('clear-chat').hidden = false;
  liaReaction = result.emergency ? 'urgent' : result.section ? 'action' : 'replied';
  renderLia();
  if (byId('lia-autospeak').checked) speak(lastAnswer, true);
}

byId('chat-form').addEventListener('submit', event => {
  event.preventDefault();
  ask(byId('question').value);
  byId('question').value = '';
  byId('question').focus();
});
for (const prompt of document.querySelectorAll('[data-question]')) {
  prompt.addEventListener('click', () => ask(prompt.dataset.question));
}

function clearChat() {
  stopDictation();
  stopSpeech();
  context = null;
  lastAnswer = '';
  liaReaction = 'ready';
  const greeting = element('p', liaGreeting);
  greeting.className = 'reply';
  byId('messages').replaceChildren(greeting);
  byId('read').hidden = true;
  byId('clear-chat').hidden = true;
  byId('question').value = '';
  byId('dictation-status').textContent = '';
  renderLia();
}

byId('clear-chat').addEventListener('click', () => {
  clearChat();
  byId('question').focus();
});

function resetTaskForm() {
  editingTask = null;
  byId('routine-form').reset();
  byId('routine-submit').textContent = 'Adicionar cuidado';
  byId('routine-cancel').hidden = true;
}

function startTaskEdit(task) {
  resetTaskForm();
  editingTask = task;
  byId('task').value = task.name;
  byId('hour').value = task.hour;
  byId('task-reminder').checked = Boolean(task.reminder);
  for (const day of dayInputs) day.checked = !task.days || task.days.includes(Number(day.value));
  byId('routine-submit').textContent = 'Salvar cuidado';
  byId('routine-cancel').hidden = false;
  byId('task').focus();
}

byId('routine-cancel').addEventListener('click', () => {
  resetTaskForm();
  byId('task').focus();
});

byId('routine-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = byId('task').value.trim();
  const days = dayInputs.filter(day => day.checked).map(day => Number(day.value));
  if (!name) { announce('Digite o nome do cuidado.'); return; }
  if (!days.length) { announce('Escolha pelo menos um dia da semana.'); dayInputs[0].focus(); return; }
  const hour = byId('hour').value;
  const reminder = byId('task-reminder').checked;
  if (reminder && !hour) {
    announce('Escolha um horário para ativar o lembrete.');
    byId('hour').focus();
    return;
  }
  const fields = { name, hour, days, reminder };
  if (editingTask) Object.assign(editingTask, fields);
  else state.tasks.push({ ...fields, completedOn: null });
  save(editingTask ? 'Cuidado atualizado.' : 'Cuidado adicionado.');
  resetTaskForm();
  renderTasks();
  byId('task').focus();
});

const noteFields = { condition: 'condition', occurred: 'note-date', mood: 'note-mood', text: 'note', impact: 'note-impact' };

function resetNoteForm() {
  editingNote = null;
  byId('diary-form').reset();
  byId('note-draft-status').hidden = true;
  byId('diary-submit').textContent = 'Salvar anotação';
  byId('diary-cancel').hidden = true;
}

function startNoteEdit(note) {
  editingNote = note;
  for (const [field, id] of Object.entries(noteFields)) byId(id).value = note[field] ?? '';
  byId('diary-submit').textContent = 'Salvar alterações';
  byId('diary-cancel').hidden = false;
  byId('condition').focus();
}

byId('diary-cancel').addEventListener('click', () => {
  resetNoteForm();
  byId('condition').focus();
});

byId('diary-form').addEventListener('submit', event => {
  event.preventDefault();
  const fields = Object.fromEntries(Object.entries(noteFields).map(([field, id]) => [field, byId(id).value.trim()]));
  if (!fields.text && !fields.mood && !fields.impact) {
    announce('Conte o que aconteceu, marque como se sentiu ou diga como isso afetou seu dia.');
    byId('note-mood').focus();
    return;
  }
  if (editingNote) Object.assign(editingNote, fields);
  else state.notes.unshift({ ...fields, date: new Date().toISOString() });
  save('Anotação salva.');
  resetNoteForm();
  renderNotes();
  byId('condition').focus();
});

function downloadText(content, filename) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

byId('download').addEventListener('click', () => {
  const content = state.notes.map(note => [
    new Date(note.date).toLocaleString('pt-BR'), note.condition || 'Anotação', noteDetails(note),
  ].join('\n')).join('\n\n');
  downloadText(content, 'entredias-diario.txt');
});

function renderGuide() {
  const guide = guides[byId('care-topic').value] ?? guides.geral;
  const list = element('ul', '');
  for (const prompt of guide.prompts) list.append(element('li', prompt));
  byId('plan-guide').replaceChildren(list);
  if (guide.overview) byId('plan-guide').prepend(element('p', guide.overview));
  if (guide.source) {
    const link = element('a', guide.source[0]);
    link.href = guide.source[1];
    byId('plan-guide').append(link);
  }
}

function openGuide(open) {
  byId('plan-guide').hidden = !open;
  byId('plan-guide-button').setAttribute('aria-expanded', String(open));
}

byId('care-topic').addEventListener('change', renderGuide);
byId('plan-guide-button').addEventListener('click', () => openGuide(byId('plan-guide').hidden));

function readPlan() {
  return Object.fromEntries(allCareFields.map(field => [field, byId(field).value.trim()]));
}

function formatCareFields(plan, fields) {
  return fields.filter(field => field !== 'care-topic' && plan[field]).map(field => {
    const label = byId(field).labels[0].textContent;
    return label + '\n' + (field === 'care-review' ? formatDay(plan[field]) : plan[field]);
  }).join('\n\n');
}

function planSummary(plan, includeHealthCard = true) {
  const details = formatCareFields(plan, planFields);
  const topic = [...byId('care-topic').options].find(option => option.value === plan['care-topic']);
  const card = includeHealthCard ? formatCareFields(plan, healthCardFields) : '';
  return [details && topic?.text, details, card && 'Ficha de saúde\n\n' + card].filter(Boolean).join('\n\n');
}

function renderPlan() {
  for (const field of allCareFields) byId(field).value = state.plan?.[field] ?? (field === 'care-topic' ? 'geral' : '');
  byId('export-plan').disabled = !planSummary(state.plan ?? {});
  byId('plan-preview').hidden = true;
  renderGuide();
}

byId('plan-form').addEventListener('submit', event => {
  event.preventDefault();
  state.plan = readPlan();
  renderPlan();
  save('Plano de cuidado salvo.');
});

byId('preview-plan').addEventListener('click', () => {
  byId('plan-summary').textContent = planSummary(readPlan()) || 'Preencha pelo menos um campo para montar seu resumo.';
  byId('plan-preview').hidden = false;
  byId('plan-preview').focus();
});

byId('export-plan').addEventListener('click', () => {
  const summary = planSummary(state.plan ?? {});
  if (summary) downloadText('Meu plano de cuidado\n\n' + summary, 'entredias-plano.txt');
});

const journey = setupJourney({
  entries: () => state.journey, save, announce, today: dayKey, formatDay, element, editButton, removeButton,
});

const journeyShares = account ? setupJourneyShares({ accountRequest, journey, element }) : null;

const reportForm = byId('report-form');
const reportPreview = byId('report-preview');
const reportContent = byId('report-content');
let reportText = '';

function clearReport() {
  journeyShares?.clearCode();
  byId('report-share-journey').hidden = true;
  reportPreview.hidden = true;
  reportContent.replaceChildren();
  byId('report-status').textContent = '';
  reportText = '';
}

function noteDay(note) {
  if (note.occurred) return note.occurred;
  const date = new Date(note.date);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')].join('-');
}

reportForm.addEventListener('input', () => {
  clearReport();
  byId('report-period').hidden = !byId('report-notes').checked;
  byId('report-journey-entries').hidden = !byId('report-journey').checked;
});

reportForm.addEventListener('submit', event => {
  event.preventDefault();
  clearReport();
  const parts = [];
  const purpose = byId('report-purpose').value.trim();
  const from = byId('report-start').value;
  const to = byId('report-end').value;
  if (byId('report-notes').checked && from && to && from > to) {
    byId('report-status').textContent = 'A data final deve ser igual ou posterior à data inicial.';
    byId('report-end').focus();
    return;
  }
  if (byId('report-journey').checked) {
    const selected = journey.selectedSummary();
    if (!selected) {
      byId('report-status').textContent = 'Selecione registros da jornada ou desmarque a opção de incluí-los.';
      (byId('report-journey-choices').querySelector('input') ?? byId('report-journey')).focus();
      return;
    }
    parts.push(['Jornada de cuidado', selected]);
  }
  if (purpose) parts.push(['Assunto da consulta', purpose]);
  if (byId('report-plan').checked) {
    parts.push(['Plano de cuidado', planSummary(state.plan ?? {}, false) || 'Nenhum plano registrado.']);
  }
  if (byId('report-health-card').checked) {
    const card = formatCareFields(state.plan ?? {}, healthCardFields);
    parts.push(['Ficha de saúde', card || 'Nenhuma informação registrada na ficha.']);
  }
  if (byId('report-routine').checked) {
    const tasks = state.tasks.map(task => [
      task.name, task.hour,
      !task.days || task.days.length === 7 ? 'Todos os dias' : task.days.map(day => weekdayNames[day]).join(', '),
    ].filter(Boolean).join(' · '));
    parts.push(['Rotina semanal', tasks.join('\n') || 'Nenhum cuidado registrado.']);
  }
  if (byId('report-notes').checked) {
    const entries = state.notes.map(note => ({ note, day: noteDay(note) }))
      .filter(({ day }) => (!from || day >= from) && (!to || day <= to))
      .sort((a, b) => b.day.localeCompare(a.day))
      .map(({ note, day }) => [
        formatDay(day) + ' · ' + (note.condition || 'Anotação'),
        noteDetails({ ...note, occurred: '' }),
      ].join('\n'));
    const period = [from && 'De ' + formatDay(from), to && 'Até ' + formatDay(to)].filter(Boolean).join(' · ');
    parts.push(['Diário de saúde' + (period ? ' · ' + period : ''), entries.join('\n\n') || 'Nenhuma anotação no período escolhido.']);
  }
  if (!parts.length) {
    byId('report-status').textContent = 'Informe um assunto ou escolha o que incluir.';
    return;
  }

  for (const [heading, content] of parts) {
    reportContent.append(element('h3', heading), element('p', content));
  }
  reportText = ['Resumo para consulta · EntreDias', ...parts.map(part => part.join('\n'))].join('\n\n');
  reportPreview.hidden = false;
  byId('report-share-journey').hidden = !journeyShares || !byId('report-journey').checked;
  reportPreview.focus();
});

byId('report-download').addEventListener('click', () => {
  if (reportText) downloadText(reportText, 'entredias-resumo-consulta.txt');
});
byId('report-print').addEventListener('click', () => {
  if (reportText) print();
});

for (const setting of settings) {
  byId(setting).addEventListener('change', event => {
    state[setting] = event.currentTarget.checked;
    applySettings();
    save('Preferência atualizada.');
  });
}

byId('erase').addEventListener('click', () => {
  if (!confirm('Apagar a rotina, o plano, a jornada, os registros, as preferências e a conversa aberta? Os compartilhamentos da jornada também serão revogados.')) return;
  clearReport();
  reportForm.reset();
  byId('report-period').hidden = true;
  state = emptyState();
  byId('report-journey-entries').hidden = true;
  journey.reset();
  journey.resetSelection();
  journey.render();
  journeyShares?.reset();
  clearChat();
  byId('lia-autospeak').checked = false;
  resetTaskForm();
  resetNoteForm();
  openGuide(false);
  applySettings();
  renderTasks();
  renderNotes();
  renderPlan();
  if (account) {
    save('Dados apagados da conta.', true);
    return;
  }
  try {
    localStorage.removeItem(key);
    announce('Dados apagados.');
  } catch {
    announce('A página foi limpa. O navegador bloqueou o acesso aos dados salvos.');
  }
});

function stopSpeech() {
  if (!activeSpeech) return;
  const wasLia = speakingForLia;
  activeSpeech = undefined;
  speakingForLia = false;
  window.speechSynthesis.cancel();
  if (document.activeElement === byId('stop-voice')) byId('listen-page').focus();
  if (document.activeElement === byId('stop-lia-voice')) byId('read').focus();
  byId('stop-voice').hidden = true;
  byId('stop-lia-voice').hidden = true;
  if (wasLia) renderLia();
}

function speak(text, asLia = false) {
  if (!speechVoice || !text) return;
  stopDictation();
  stopSpeech();
  const speech = new SpeechSynthesisUtterance(text);
  speech.voice = speechVoice;
  speech.lang = speechVoice.lang;
  activeSpeech = speech;
  speakingForLia = asLia;
  speech.onend = speech.onerror = () => {
    if (activeSpeech === speech) stopSpeech();
  };
  byId('stop-voice').hidden = false;
  byId('stop-lia-voice').hidden = !asLia;
  renderLia();
  speechSynthesis.speak(speech);
}

if ('speechSynthesis' in window) {
  const refreshVoice = () => {
    speechVoice = speechSynthesis.getVoices().find(voice => voice.localService && /^pt(?:-|$)/i.test(voice.lang));
    byId('read').hidden = !speechVoice || !lastAnswer;
    byId('listen-page').hidden = !speechVoice;
    byId('lia-autospeak-setting').hidden = !speechVoice;
    byId('voice-availability').textContent = speechVoice
      ? 'Use Ouvir esta página para escutar o conteúdo visível. Você também pode ativar a leitura das respostas da Lia.'
      : 'Para ouvir, instale ou habilite uma voz em português no seu aparelho.';
  };
  refreshVoice();
  speechSynthesis.addEventListener('voiceschanged', refreshVoice);
  byId('read').addEventListener('click', () => speak(lastAnswer, true));
  byId('listen-page').addEventListener('click', () => {
    const view = document.querySelector('.view:not([hidden])');
    speak(view.innerText);
  });
  byId('stop-voice').addEventListener('click', stopSpeech);
  byId('stop-lia-voice').addEventListener('click', stopSpeech);
}

function stopConversationAudio() {
  stopDictation();
  stopSpeech();
}
addEventListener('hashchange', stopConversationAudio);
addEventListener('pagehide', stopConversationAudio);

addEventListener('hashchange', () => {
  if (!workspaceAvailable) return;
  announce('');
  showSection(true);
  updateDate();
});
function updateVisibleDate() {
  if (workspaceAvailable && !document.hidden) {
    updateDate();
    renderReminders();
    journey.overview();
  }
}
document.addEventListener('visibilitychange', updateVisibleDate);
setInterval(updateVisibleDate, 30000);
if (workspaceAvailable) {
  showSection();
  applySettings();
  updateDate();
  renderNotes();
  renderPlan();
  journey.render();
  if (storageIssue) announce('Os dados anteriores não puderam ser carregados neste navegador.');
}
