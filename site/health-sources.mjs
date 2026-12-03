export const healthSources = {
  az: ['Ministério da Saúde · Saúde de A a Z', 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z'],
  pcdt: ['Conitec · Protocolos Clínicos e Diretrizes Terapêuticas', 'https://www.gov.br/conitec/pt-br/assuntos/avaliacao-de-tecnologias-em-saude/protocolos-clinicos-e-diretrizes-terapeuticas/pcdt'],
  cfm: ['Conselho Federal de Medicina · Resolução nº 2.472/2026', 'https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2026/2472_2026.pdf'],
  samu: ['Ministério da Saúde · SAMU 192', 'https://www.gov.br/saude/pt-br/composicao/saes/samu-192/'],
  estomia: ['Ministério da Saúde · Guia de Atenção à Saúde da Pessoa com Estomia', 'https://bvsms.saude.gov.br/bvs/publicacoes/guia_atencao_saude_pessoa_estomia.pdf'],
  rara: ['Ministério da Saúde · Tratamentos de doenças raras no SUS', 'https://www.gov.br/saude/pt-br/composicao/saes/doencas-raras/tratamentos'],
  imune: ['Ministério da Saúde · Vacinas para grupos especiais', 'https://www.gov.br/saude/pt-br/vacinacao/grupos-especiais'],
  mental: ['Ministério da Saúde · Centros de Atenção Psicossocial (CAPS)', 'https://www.gov.br/saude/pt-br/composicao/saes/desmad/raps/caps/caps'],
  acesso: ['Ministério da Saúde · Rede de Cuidados à Pessoa com Deficiência', 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-pessoa-com-deficiencia/rcpd'],
  auditory: ['Ministério da Saúde · Cuidados em otorrinolaringologia e fonoaudiologia', 'https://www.gov.br/saude/pt-br/composicao/saes/agora-tem-especialistas/publicacoes/protocolo-de-encaminhamento-as-ofertas-de-cuidados-integrados-de-otorrino.pdf'],
  visual: ['Ministério da Saúde · Atenção à pessoa com deficiência visual', 'https://bvsms.saude.gov.br/bvs/saudelegis/gm/2008/prt3128_24_12_2008.html'],
  autism: ['Ministério da Saúde · Linha de cuidado para pessoas autistas', 'https://bvsms.saude.gov.br/bvs/publicacoes/linha_cuidado_pessoas_tea.pdf'],
  bula: ['Anvisa · Bulário Eletrônico', 'https://www.gov.br/anvisa/pt-br/sistemas/bulario-eletronico'],
  medlineplus: ['MedlinePlus.gov · Arquivos XML da Biblioteca Nacional de Medicina dos EUA', 'https://medlineplus.gov/xml.html'],
};

export function sourceInstitution(url) {
  const { hostname, pathname } = new URL(url);
  if (hostname === 'sistemas.cfm.org.br') return 'Conselho Federal de Medicina';
  if (hostname === 'www.gov.br' && pathname.startsWith('/conitec/')) return 'Conitec · Ministério da Saúde';
  if (hostname === 'www.gov.br' && pathname.startsWith('/anvisa/')) return 'Anvisa';
  if (hostname.endsWith('.saude.gov.br') || (hostname === 'www.gov.br' && pathname.startsWith('/saude/'))) {
    return 'Ministério da Saúde';
  }
  return hostname;
}
