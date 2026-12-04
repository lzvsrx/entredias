export const journeyTypes = {
  consulta: 'Consulta ou retorno',
  alta: 'Alta e transição de cuidado',
  exame: 'Exame',
  encaminhamento: 'Encaminhamento',
  medicamento: 'Medicamento em uso',
  material: 'Material ou dispositivo',
  prevencao: 'Vacina ou prevenção',
  reabilitacao: 'Meta de reabilitação',
  domicilio: 'Visita ou cuidado em casa',
  apoio: 'Apoio de uma pessoa de confiança',
  tarefa: 'Tarefa de cuidado',
};

export const journeyFields = {
  title: 120,
  source: 160,
  details: 1000,
  next: 240,
};

export const journeyLimit = 150;

export function validJourney(value) {
  return Array.isArray(value) && value.length <= journeyLimit && value.every(entry =>
    entry && typeof entry.type === 'string' && Object.hasOwn(journeyTypes, entry.type)
    && Object.entries(journeyFields).every(([key, max]) => typeof entry[key] === 'string' && entry[key].length <= max)
    && entry.title.trim() && typeof entry.done === 'boolean'
    && typeof entry.date === 'string' && (entry.date === '' || (
      /^\d{4}-\d{2}-\d{2}$/.test(entry.date)
      && Number.isFinite(Date.parse(entry.date))
      && new Date(entry.date).toISOString().slice(0, 10) === entry.date
    ))
  );
}
