export const guides = {
  geral: {
    prompts: ['O que quero conseguir fazer no dia a dia?', 'Qual cuidado já combinei com a equipe?', 'Como e quando vamos rever o plano?'],
  },
  estomia: {
    overview: 'O acompanhamento pode envolver orientação sobre a bolsa coletora, a pele e a reposição de materiais. A equipe de estomias ajuda a definir o cuidado para sua situação.',
    prompts: ['Quais materiais a equipe indicou e onde posso repor?', 'Que mudanças na bolsa ou na pele devo anotar?', 'Quem devo procurar se tiver dúvidas entre consultas?'],
    source: ['Guia do Ministério da Saúde para pessoas com estomia', 'https://bvsms.saude.gov.br/bvs/publicacoes/guia_atencao_saude_pessoa_estomia.pdf'],
  },
  rara: {
    overview: 'O cuidado varia conforme a condição. Pode envolver tratamento de sintomas, prevenção de complicações e apoio à qualidade de vida. A equipe de referência pode explicar o que existe para o seu diagnóstico.',
    prompts: ['Qual equipe coordena meu acompanhamento?', 'Que exames e orientações devo levar ao próximo atendimento?', 'Qual mudança no meu dia a dia quero discutir primeiro?'],
    source: ['Tratamentos de doenças raras no SUS', 'https://www.gov.br/saude/pt-br/composicao/saes/doencas-raras/tratamentos'],
  },
  imune: {
    overview: 'Imunodeficiência, imunossupressão e doenças autoimunes exigem avaliações diferentes. A equipe pode revisar seu histórico e orientar quais vacinas ou outros cuidados se aplicam ao seu caso.',
    prompts: ['Quais cuidados a equipe já combinou comigo?', 'Que mudanças ou infecções a equipe quer que eu anote?', 'Com quem devo conferir meu calendário de vacinação e minhas próximas consultas?'],
    source: ['Ministério da Saúde · Vacinas para grupos especiais', 'https://www.gov.br/saude/pt-br/vacinacao/grupos-especiais'],
  },
  mental: {
    overview: 'O acompanhamento em saúde mental pode incluir apoio psicossocial, psicoterapia ou medicamentos, de acordo com a avaliação. A UBS e os CAPS fazem parte da rede do SUS.',
    prompts: ['Que mudança de humor, sono ou rotina quero relatar?', 'Que apoio e próximos encontros já combinei com a equipe?', 'Quem posso contatar se precisar de ajuda antes da próxima consulta?'],
    source: ['Ministério da Saúde · Como funciona o CAPS', 'https://www.gov.br/saude/pt-br/composicao/saes/desmad/raps/caps/caps'],
  },
  acesso: {
    overview: 'A rede do SUS inclui serviços de reabilitação e tecnologia assistiva. Você pode anotar as barreiras na sua rotina e perguntar sobre os serviços da sua região.',
    prompts: ['O que dificulta meu atendimento hoje?', 'Como prefiro receber informações e me comunicar?', 'Qual apoio preciso que a equipe confirme antes da consulta?'],
    source: ['Ministério da Saúde · Rede de Cuidados à Pessoa com Deficiência', 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-pessoa-com-deficiencia/rcpd'],
  },
};

export const careSources = [
  {
    category: 'guide',
    title: 'Pessoa com deficiência: serviços do SUS e reabilitação',
    url: guides.acesso.source[1],
    terms: 'cer acessibilidade deficiência auditiva visual motora intelectual tecnologia assistiva',
  },
  {
    category: 'guide',
    title: 'Anvisa: bulas e registro de medicamentos',
    url: 'https://www.gov.br/anvisa/pt-br/sistemas/sistema-de-consultas/',
    terms: 'bulário farmaco remédio medicamentos segurança',
  },
  {
    category: 'guide',
    title: 'Saúde mental no SUS e acesso aos CAPS',
    url: guides.mental.source[1],
    terms: 'psiquiatria psicologia raps sofrimento psicossocial',
  },
  {
    category: 'guide',
    title: 'Depressão em adultos: orientações para pacientes e familiares',
    url: 'https://linhasdecuidado.saude.gov.br/portal/depressao/sou-paciente-familiar/',
    terms: 'saúde mental depressivo tratamento apoio',
  },
  {
    category: 'guide',
    title: 'Imunidade: vacinação para pessoas com condições específicas',
    url: guides.imune.source[1],
    terms: 'crie vacina imunossupressao imunodeficiencia sistema imunologico',
  },
  {
    category: 'guide',
    title: 'Imunodeficiência primária: protocolo do SUS',
    url: 'https://www.gov.br/conitec/pt-br/midias/protocolos/pcdt-imunodeficienciaprimaria.pdf',
    terms: 'sistema imunológico imunidade deficiência de anticorpos',
  },
  {
    category: 'guide',
    title: 'Medicamentos por CID e protocolo do SUS',
    url: 'https://www.gov.br/conitec/pt-br/protocolos-clinicos-e-diretrizes-terapeuticas/medicamentos-por-cid-e-pcdt',
    terms: 'tratamentos medicamentos conitec',
  },
  {
    category: 'guide',
    title: 'Diretrizes nacionais de cuidado e tratamento',
    url: 'https://www.gov.br/conitec/pt-br/assuntos/avaliacao-de-tecnologias-em-saude/protocolos-clinicos-e-diretrizes-terapeuticas/diretrizes-brasileiras-db',
    terms: 'tratamentos cirurgia reabilitacao conitec',
  },
  {
    category: 'guide',
    title: 'Protocolos de uso de tecnologias no SUS',
    url: 'https://www.gov.br/conitec/pt-br/assuntos/avaliacao-de-tecnologias-em-saude/protocolos-clinicos-e-diretrizes-terapeuticas/protocolos-de-uso-pu',
    terms: 'tratamentos medicamentos conitec',
  },
];
