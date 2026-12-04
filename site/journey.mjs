import { journeyTypes, journeyFields, journeyLimit, validJourney } from './journey-data.mjs';

const byId = id => document.getElementById(id);
const fields = ['type', ...Object.keys(journeyFields), 'date'];
const productTypes = new Set(['medicamento', 'material']);

export function setupJourney({ entries, save, announce, today, formatDay, element, editButton, removeButton }) {
  const form = byId('journey-form');
  const type = byId('journey-type');
  const filterType = byId('journey-filter-type');
  const filterStatus = byId('journey-filter-status');
  const reportChoices = byId('report-journey-choices');
  const selected = new Map();
  let editing;

  for (const [value, label] of Object.entries(journeyTypes)) {
    type.add(new Option(label, value));
    filterType.add(new Option(label, value));
  }

  function displayType() {
    const product = productTypes.has(type.value);
    byId('journey-title-label').textContent = product ? 'Nome e apresentação ou modelo' : 'Nome do registro';
    byId('journey-date-label').textContent = product ? 'Data para conferir ou repor (opcional)' : 'Data prevista (opcional)';
    byId('journey-source-label').textContent = 'Responsável, serviço ou origem da orientação (opcional)';
    byId('journey-details-label').textContent = product ? 'Orientação recebida e data em que foi conferida (opcional)' : 'O que foi combinado? (opcional)';
  }

  function reset() {
    editing = undefined;
    form.reset();
    byId('journey-save').textContent = 'Adicionar à jornada';
    byId('journey-cancel').hidden = true;
    displayType();
  }

  function caption(entry) {
    return [journeyTypes[entry.type], formatDay(entry.date), entry.done ? 'Concluído' : 'Em aberto'].filter(Boolean).join(' · ');
  }

  function summary(entry) {
    return [caption(entry), entry.source && 'Responsável ou fonte — ' + entry.source,
      entry.details, entry.next && 'Próximo passo — ' + entry.next].filter(Boolean).join('\n');
  }

  function openEntry(entry, requestedType) {
    if (entry) {
      editing = entry;
      for (const field of fields) form.elements.namedItem(field).value = entry[field];
      byId('journey-save').textContent = 'Salvar alterações';
      byId('journey-cancel').hidden = false;
    } else if (!editing && fields.slice(1).every(field => !form.elements.namedItem(field).value.trim())) {
      type.value = requestedType;
    }
    displayType();
    byId('journey-title').focus();
  }

  function overview() {
    const due = entries().filter(entry => !entry.done && entry.date && entry.date <= today()).length;
    byId('journey-overview').textContent = due
      ? due + (due === 1 ? ' registro em aberto com data até hoje.' : ' registros em aberto com data até hoje.')
      : 'Nenhum registro em aberto com data até hoje.';
  }

  function renderList() {
    const visible = [...entries()].filter(entry => (!filterType.value || entry.type === filterType.value)
      && (!filterStatus.value || entry.done === (filterStatus.value === 'done')));
    visible.sort((a, b) => Number(a.done) - Number(b.done)
      || (a.date || '9999').localeCompare(b.date || '9999'));
    const list = byId('journey-entries');
    list.replaceChildren();
    for (const entry of visible) {
      const row = element('li', '');
      const status = element('button', entry.done ? 'Reabrir' : 'Marcar concluído');
      status.type = 'button';
      status.setAttribute('aria-label', status.textContent + ' · ' + entry.title);
      status.addEventListener('click', () => {
        entry.done = !entry.done;
        save(entry.done ? 'Registro concluído.' : 'Registro reaberto.');
        render(entry);
      });
      const actions = element('div', '');
      actions.className = 'entry-actions';
      actions.append(status, editButton('Editar ' + entry.title, () => openEntry(entry)),
        removeButton('Excluir ' + entry.title, () => {
          if (!confirm('Excluir este registro da jornada?')) return;
          if (editing === entry) reset();
          entries().splice(entries().indexOf(entry), 1);
          save('Registro excluído.');
          render();
          byId('journey-title').focus();
        }));
      if (entry.next && entry.type !== 'tarefa') {
        const task = element('button', 'Preparar tarefa com o próximo passo');
        task.type = 'button';
        task.addEventListener('click', () => {
          if (editing || fields.slice(1).some(field => form.elements.namedItem(field).value.trim())) {
            announce('Termine ou cancele a edição aberta antes de preparar a tarefa.');
            byId('journey-title').focus();
            return;
          }
          reset();
          openEntry(undefined, 'tarefa');
          byId('journey-title').value = entry.next.slice(0, journeyFields.title);
          byId('journey-details').value = entry.next;
          byId('journey-source').value = entry.source;
          announce('Revise o rascunho da tarefa e adicione à jornada.');
        });
        actions.append(task);
      }
      row.append(element('h3', entry.title), element('p', summary(entry)), actions);
      list.append(row);
    }
    byId('journey-count').textContent = visible.length ? visible.length + ' registro(s).' : 'Nenhum registro para exibir.';
    return { list, visible };
  }

  function renderReportChoices() {
    for (const entry of selected.keys()) {
      if (!entries().includes(entry)) selected.delete(entry);
    }
    reportChoices.replaceChildren();
    for (const entry of entries()) {
      const label = element('label', '');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = selected.has(entry);
      input.addEventListener('change', () => {
        if (input.checked) selected.set(entry, true);
        else selected.delete(entry);
      });
      label.append(input, document.createTextNode(' ' + entry.title + ' · ' + caption(entry)));
      reportChoices.append(label);
    }
    if (!reportChoices.children.length) reportChoices.append(element('p', 'Nenhum registro salvo na jornada.'));
  }

  function render(focusEntry) {
    const { list, visible } = renderList();
    renderReportChoices();
    overview();
    if (focusEntry) (list.children[visible.indexOf(focusEntry)]?.querySelector('button') ?? filterStatus).focus();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(form);
    const entry = Object.fromEntries(fields.map(field => [field, values.get(field).trim()]));
    entry.done = editing?.done ?? false;
    if (!validJourney([entry])) {
      announce('Confira o nome e a data do registro.');
      (entry.title ? byId('journey-date') : byId('journey-title')).focus();
      return;
    }
    if (!editing && entries().length >= journeyLimit) {
      announce('A jornada está cheia. Exclua um registro antes de adicionar outro.');
      return;
    }
    if (editing) Object.assign(editing, entry);
    else entries().push(entry);
    save(editing ? 'Registro atualizado.' : 'Registro adicionado à jornada.');
    reset();
    render();
    byId('journey-title').focus();
  });
  byId('journey-cancel').addEventListener('click', () => {
    reset();
    byId('journey-title').focus();
  });
  type.addEventListener('change', displayType);
  filterType.addEventListener('change', renderList);
  filterStatus.addEventListener('change', renderList);
  function resetSelection() {
    selected.clear();
    renderReportChoices();
  }
  return {
    openEntry, overview, render, reset, resetSelection, summary,
    selectedRecords: () => entries().filter(entry => selected.has(entry)),
    selectedSummary: () => entries().filter(entry => selected.has(entry))
      .map(entry => entry.title + '\n' + summary(entry)).join('\n\n'),
  };
}
