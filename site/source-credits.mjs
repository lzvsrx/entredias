import { conditionGuides } from './condition-guides.mjs';
import { treatmentGuides } from './treatment-guides.mjs';
import { careSources } from './care-guide.mjs';
import { healthSources, sourceInstitution } from './health-sources.mjs';

function sourceItem([label, href], use, language) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.textContent = label;
  link.href = href;
  if (language) link.hreflang = language;
  item.append(link);
  if (use) item.append(' · ' + use);
  return item;
}

const conditions = document.getElementById('condition-credits');
for (const guide of [...conditionGuides].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'))) {
  const details = document.createElement('details');
  const heading = document.createElement('summary');
  heading.textContent = guide.title;
  const list = document.createElement('ul');
  list.className = 'source-links';
  list.append(sourceItem(guide.source, 'Base da ficha educativa'));
  const treatment = treatmentGuides[guide.internationalTopic];
  if (treatment) list.append(sourceItem(treatment.source, 'Medicamentos, tratamentos e acompanhamento'));
  if (guide.internationalSource) {
    list.append(sourceItem(guide.internationalSource, 'Leitura complementar', 'en'));
  }
  if (guide.internationalTopic) {
    list.append(
      sourceItem(['MedlinePlus.gov · Biblioteca Nacional de Medicina dos EUA', 'https://medlineplus.gov/' + guide.internationalTopic], 'Leitura complementar em inglês', 'en'),
      sourceItem(['MedlinePlus.gov · Biblioteca Nacional de Medicina dos EUA', 'https://medlineplus.gov/spanish/' + guide.internationalTopic], 'Leitura complementar em espanhol', 'es'),
    );
  }
  details.append(heading, list);
  conditions.append(details);
}

const guides = document.getElementById('guide-credits');
for (const { title, url } of careSources) {
  guides.append(sourceItem([title, url], sourceInstitution(url)));
}

const assistant = document.getElementById('assistant-credits');
for (const key of ['samu', 'estomia', 'rara', 'imune', 'mental', 'acesso', 'auditory', 'visual', 'autism', 'pcdt', 'cfm']) {
  assistant.append(sourceItem(healthSources[key]));
}
