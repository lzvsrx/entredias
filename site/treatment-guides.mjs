// Examples from the cited documents, without regimens or individual recommendations.
export const treatmentGuides = {
  'diabetestype2.html': {
    options: [
      ['Metformina (via oral)', 'Ajuda a controlar a glicose no sangue. A equipe avalia a função dos rins e a tolerância digestiva.'],
      ['Dapagliflozina (via oral)', 'É uma opção para perfis definidos no protocolo. Fatores cardiovasculares e renais entram na decisão.'],
      ['Insulina (injeção sob a pele)', 'Pode ser necessária em algumas situações. A equipe orienta o uso, o monitoramento da glicose e como agir se ela ficar baixa.'],
      ['Educação para o autocuidado', 'Orientação alimentar e atividade física adaptada podem fazer parte do tratamento, junto com a prevenção de complicações.'],
    ],
    followup: 'A equipe revisa o controle da glicose, os exames dos rins e o risco de glicose baixa de acordo com o tratamento em uso.',
    source: ['Conitec · Protocolo do diabetes tipo 2 (2026)', 'https://www.gov.br/conitec/pt-br/midias/protocolos/2026/pcdt-diabete-melito-tipo-2/@@display-file/file'],
  },
  'asthma.html': {
    options: [
      ['Corticoide inalatório', 'Age sobre a inflamação das vias aéreas. O protocolo também descreve associações, como budesonida com formoterol, em situações específicas.'],
      ['Revisão do inalador e plano para piora', 'A equipe pode observar como a pessoa usa o dispositivo, corrigir dificuldades e combinar por escrito qual é a conduta se os sintomas piorarem.'],
    ],
    followup: 'Na revisão, a equipe pode conferir sintomas, crises, técnica de inalação, uso dos medicamentos e função pulmonar.',
    source: ['Ministério da Saúde · Protocolo da asma (2026)', 'https://www.gov.br/saude/pt-br/assuntos/pcdt/a/asma/view'],
  },
  'epilepsy.html': {
    options: [
      ['Medicamentos para prevenir crises', 'Em geral são de uso oral. A neurologia escolhe conforme o tipo de crise, possíveis efeitos adversos, interações e características da pessoa.'],
      ['Avaliação para cirurgia ou outros recursos', 'Se as crises persistirem apesar de tratamento adequado, um serviço especializado pode avaliar se cirurgia ou outras opções fazem sentido.'],
    ],
    followup: 'O registro de quando as crises ocorreram, como foram e como a pessoa se recuperou ajuda a equipe a revisar o plano.',
    source: ['Ministério da Saúde · Protocolo de epilepsia', 'https://www.gov.br/saude/pt-br/assuntos/pcdt/e/epilepsia/view'],
  },
  'depression.html': {
    options: [
      ['Psicoterapia', 'A terapia cognitivo-comportamental e a terapia interpessoal são exemplos descritos na linha de cuidado. São oferecidas por profissionais capacitados.'],
      ['Antidepressivos', 'Podem ser indicados após avaliação clínica. A escolha considera outros problemas de saúde, medicamentos em uso, efeitos adversos e se há história de mania ou suspeita de transtorno bipolar.'],
      ['Apoio psicossocial', 'A UBS e a rede de saúde mental podem organizar acompanhamento e apoio para a vida diária, conforme a necessidade da pessoa.'],
    ],
    followup: 'As consultas permitem revisar humor, sono, funcionamento no dia a dia e efeitos do tratamento. Combine com a equipe como pedir ajuda antes do retorno.',
    source: ['Ministério da Saúde · Planejamento terapêutico da depressão no adulto', 'https://linhasdecuidado.saude.gov.br/portal/depressao/unidade-de-atencao-primaria/planejamento-terapeutico/'],
  },
  'crohnsdisease.html': {
    options: [
      ['Medicamentos para controlar a inflamação', 'Corticoides podem ser usados para induzir melhora em situações específicas. Imunossupressores e medicamentos biológicos são outras opções que a gastroenterologia pode avaliar para manter o controle da doença.'],
      ['Nutrição enteral', 'Uma fórmula nutricional, tomada ou administrada por sonda quando indicado, pode fazer parte do tratamento de casos selecionados com acompanhamento profissional.'],
      ['Cirurgia', 'Pode ser considerada em complicações ou quando o tratamento clínico não controla a doença. Depois da cirurgia, a equipe pode manter o acompanhamento da inflamação.'],
    ],
    followup: 'A equipe acompanha sintomas, exames, nutrição e efeitos das terapias. Algumas opções exigem avaliação de infecções e monitoramento específico.',
    source: ['NHS · Tratamento da doença de Crohn (inglês)', 'https://www.nhs.uk/conditions/crohns-disease/#medical-treatments'],
  },
  'endometriosis.html': {
    options: [
      ['Medicamentos para dor', 'Analgésicos e anti-inflamatórios são exemplos considerados no protocolo. A escolha depende dos riscos e das condições de saúde da pessoa.'],
      ['Terapias hormonais', 'O protocolo descreve progestágenos e outras opções hormonais para casos selecionados. Planos de gestação, contraindicações e efeitos adversos influenciam a escolha.'],
      ['Cirurgia', 'Pode ser avaliada em situações específicas, como sintomas que permanecem incapacitantes ou comprometimento de outros órgãos. A equipe discute benefícios, riscos e impacto na fertilidade.'],
    ],
    followup: 'Registre a dor e como ela interfere na rotina. A equipe pode acompanhar a evolução dos sintomas e rever o plano conforme seus objetivos.',
    source: ['Ministério da Saúde · Protocolo da endometriose', 'https://www.gov.br/saude/pt-br/assuntos/pcdt/e/endometriose/view'],
  },
  'immunesystemanddisorders.html': {
    options: [
      ['Reposição de imunoglobulina', 'O protocolo brasileiro prevê imunoglobulina humana para perfis específicos de imunodeficiência primária com defeitos de anticorpos. A indicação e a administração são acompanhadas por um serviço especializado.'],
      ['Revisão das vacinas', 'A equipe pode revisar o histórico e orientar a vacinação conforme a condição imunológica. Imunodeficiências diferentes podem exigir cuidados diferentes.'],
    ],
    followup: 'A equipe pode pedir um registro das infecções, dos exames e das reações durante o acompanhamento.',
    source: ['Ministério da Saúde · Protocolo para imunodeficiência com defeitos de anticorpos', 'https://www.gov.br/saude/pt-br/assuntos/pcdt/i/imunodeficiencia-primaria-com-predominancia-de-defeitos-de-anticorpos-imunoglobulina-humana/view'],
  },
  'ostomy.html': {
    options: [
      ['Recursos de cuidado com a estomia', 'A estomaterapia pode avaliar o ajuste da bolsa, a proteção da pele e os materiais necessários de acordo com o formato do estoma e a rotina da pessoa.'],
      ['Apoio nutricional e avaliação cirúrgica', 'A equipe pode orientar dúvidas de alimentação e hidratação conforme o tipo de estomia. Quando a estomia é temporária, a equipe cirúrgica pode discutir se há possibilidade de reversão.'],
    ],
    followup: 'Anote a frequência de vazamentos, mudanças na pele e dificuldades com a bolsa. Leve essas informações à equipe que acompanha a estomia.',
    source: ['Ministério da Saúde · Guia de Atenção à Saúde da Pessoa com Estomia', 'https://bvsms.saude.gov.br/bvs/publicacoes/guia_atencao_saude_pessoa_estomia.pdf'],
  },
};
