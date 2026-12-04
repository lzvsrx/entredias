import { conditionGuides } from './condition-guides.mjs';

const sources = Object.fromEntries(conditionGuides.map(guide => [guide.internationalTopic, guide.source]));

// Educational examples from the linked sources.
export const treatmentGuides = {
  'diabetestype2.html': {
    products: 'Metformina, dapagliflozina e insulina são exemplos do protocolo para perfis específicos. Confirme com a equipe a apresentação prescrita e quais recursos de monitoramento são pertinentes ao seu caso.',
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
    products: 'Inaladores contêm medicamentos e podem ter dispositivos diferentes entre si. Peça à equipe para demonstrar a técnica com o modelo indicado e confirmar se um espaçador é compatível e necessário.',
    options: [
      ['Corticoide inalatório', 'Age sobre a inflamação das vias aéreas. O protocolo também descreve associações, como budesonida com formoterol, em situações específicas.'],
      ['Revisão do inalador e plano para piora', 'A equipe pode observar como a pessoa usa o dispositivo, corrigir dificuldades e combinar por escrito qual é a conduta se os sintomas piorarem.'],
    ],
    followup: 'Na revisão, a equipe pode conferir sintomas, crises, técnica de inalação, uso dos medicamentos e função pulmonar.',
    source: ['Ministério da Saúde · Protocolo da asma (2026)', 'https://www.gov.br/saude/pt-br/assuntos/pcdt/a/asma/view'],
  },
  'epilepsy.html': {
    products: 'Medicamentos anticrise variam conforme o tipo de crise e as características da pessoa. Confira com a farmácia o princípio ativo e a apresentação prescritos.',
    options: [
      ['Medicamentos para prevenir crises', 'Em geral são de uso oral. A neurologia escolhe conforme o tipo de crise, possíveis efeitos adversos, interações e características da pessoa.'],
      ['Avaliação para cirurgia ou outros recursos', 'Se as crises persistirem apesar de tratamento adequado, um serviço especializado pode avaliar se cirurgia ou outras opções fazem sentido.'],
    ],
    followup: 'O registro de quando as crises ocorreram, como foram e como a pessoa se recuperou ajuda a equipe a revisar o plano.',
    source: ['Ministério da Saúde · Protocolo de epilepsia', 'https://www.gov.br/saude/pt-br/assuntos/pcdt/e/epilepsia/view'],
  },
  'depression.html': {
    products: 'Os antidepressivos são uma categoria de produtos que pode integrar o cuidado. A escolha exige avaliação profissional. Psicoterapia e apoio psicossocial também podem fazer parte do plano.',
    options: [
      ['Psicoterapia', 'A terapia cognitivo-comportamental e a terapia interpessoal são exemplos descritos na linha de cuidado. São oferecidas por profissionais capacitados.'],
      ['Antidepressivos', 'Podem ser indicados após avaliação clínica. A escolha considera outros problemas de saúde, medicamentos em uso, efeitos adversos e se há história de mania ou suspeita de transtorno bipolar.'],
      ['Apoio psicossocial', 'A UBS e a rede de saúde mental podem organizar acompanhamento e apoio para a vida diária, conforme a necessidade da pessoa.'],
    ],
    followup: 'As consultas permitem revisar humor, sono, funcionamento no dia a dia e efeitos do tratamento. Combine com a equipe como pedir ajuda antes do retorno.',
    source: ['Ministério da Saúde · Planejamento terapêutico da depressão no adulto', 'https://linhasdecuidado.saude.gov.br/portal/depressao/unidade-de-atencao-primaria/planejamento-terapeutico/'],
  },
  'crohnsdisease.html': {
    products: 'Corticoides, imunossupressores, biológicos e fórmulas de nutrição enteral são categorias distintas. A gastroenterologia e a nutrição avaliam a finalidade e o acompanhamento de cada uma.',
    options: [
      ['Medicamentos para controlar a inflamação', 'Corticoides podem ser usados para induzir melhora em situações específicas. Imunossupressores e medicamentos biológicos são outras opções que a gastroenterologia pode avaliar para manter o controle da doença.'],
      ['Nutrição enteral', 'Uma fórmula nutricional, tomada ou administrada por sonda quando indicado, pode fazer parte do tratamento de casos selecionados com acompanhamento profissional.'],
      ['Cirurgia', 'Pode ser considerada em complicações ou quando o tratamento clínico não controla a doença. Depois da cirurgia, a equipe pode manter o acompanhamento da inflamação.'],
    ],
    followup: 'A equipe acompanha sintomas, exames, nutrição e efeitos das terapias. Algumas opções exigem avaliação de infecções e monitoramento específico.',
    source: ['NHS · Tratamento da doença de Crohn (inglês)', 'https://www.nhs.uk/conditions/crohns-disease/#medical-treatments'],
  },
  'endometriosis.html': {
    products: 'Analgésicos, anti-inflamatórios e progestágenos são exemplos de categorias que podem ser avaliadas. O plano reprodutivo e o histórico de saúde influenciam a escolha.',
    options: [
      ['Medicamentos para dor', 'Analgésicos e anti-inflamatórios são exemplos considerados no protocolo. A escolha depende dos riscos e das condições de saúde da pessoa.'],
      ['Terapias hormonais', 'O protocolo descreve progestágenos e outras opções hormonais para casos selecionados. Planos de gestação, contraindicações e efeitos adversos influenciam a escolha.'],
      ['Cirurgia', 'Pode ser avaliada em situações específicas, como sintomas que permanecem incapacitantes ou comprometimento de outros órgãos. A equipe discute benefícios, riscos e impacto na fertilidade.'],
    ],
    followup: 'Registre a dor e como ela interfere na rotina. A equipe pode acompanhar a evolução dos sintomas e rever o plano conforme seus objetivos.',
    source: ['Ministério da Saúde · Protocolo da endometriose', 'https://www.gov.br/saude/pt-br/assuntos/pcdt/e/endometriose/view'],
  },
  'immunesystemanddisorders.html': {
    products: 'A imunoglobulina humana é um medicamento biológico. O serviço especializado confirma se a pessoa atende aos critérios do protocolo e orienta onde receber e acompanhar o tratamento.',
    options: [
      ['Reposição de imunoglobulina', 'O protocolo brasileiro prevê imunoglobulina humana para perfis específicos de imunodeficiência primária com defeitos de anticorpos. A indicação e a administração são acompanhadas por um serviço especializado.'],
      ['Revisão das vacinas', 'A equipe pode revisar o histórico e orientar a vacinação conforme a condição imunológica. Imunodeficiências diferentes podem exigir cuidados diferentes.'],
    ],
    followup: 'A equipe pode pedir um registro das infecções, dos exames e das reações durante o acompanhamento.',
    source: ['Ministério da Saúde · Protocolo para imunodeficiência com defeitos de anticorpos', 'https://www.gov.br/saude/pt-br/assuntos/pcdt/i/imunodeficiencia-primaria-com-predominancia-de-defeitos-de-anticorpos-imunoglobulina-humana/view'],
  },
  'ostomy.html': {
    products: 'Bolsa coletora drenável ou fechada, sistemas de uma ou duas peças e barreiras de proteção da pele são exemplos descritos no guia. Estomaterapia avalia o modelo, o ajuste e a necessidade de acessórios e orienta como obter reposição.',
    options: [
      ['Recursos de cuidado com a estomia', 'A estomaterapia pode avaliar o ajuste da bolsa, a proteção da pele e os materiais necessários de acordo com o formato do estoma e a rotina da pessoa.'],
      ['Apoio nutricional e avaliação cirúrgica', 'A equipe pode orientar dúvidas de alimentação e hidratação conforme o tipo de estomia. Quando a estomia é temporária, a equipe cirúrgica pode discutir se há possibilidade de reversão.'],
    ],
    followup: 'Anote a frequência de vazamentos, mudanças na pele e dificuldades com a bolsa. Leve essas informações à equipe que acompanha a estomia.',
    source: ['Ministério da Saúde · Guia de Atenção à Saúde da Pessoa com Estomia', 'https://bvsms.saude.gov.br/bvs/publicacoes/guia_atencao_saude_pessoa_estomia.pdf'],
  },
  'hearingdisordersanddeafness.html': {
    options: [
      ['Reabilitação auditiva e comunicação', 'A equipe avalia a audição, as atividades que a pessoa deseja realizar e suas preferências de comunicação. Pode combinar acompanhamento fonoaudiológico e apoio em Libras.'],
    ],
    products: 'Aparelho de amplificação sonora individual (AASI) e implante coclear têm finalidades e critérios diferentes. A equipe avalia indicação, adaptação e acompanhamento.',
    followup: 'Converse sobre compreensão da fala, conforto, manutenção e a forma de comunicação que funciona nos seus ambientes.',
    source: sources['hearingdisordersanddeafness.html'],
  },
  'visionimpairmentandblindness.html': {
    options: [
      ['Reabilitação visual', 'O serviço pode avaliar a visão funcional e treinar o uso de recursos para leitura e outras atividades. Orientação e mobilidade podem fazer parte da reabilitação.'],
    ],
    products: 'Recursos ópticos de ampliação e auxílios não ópticos, como materiais ampliados e ajustes de contraste, podem ser avaliados conforme a tarefa.',
    followup: 'Leve exemplos das atividades que você quer realizar e relate como foi usar o recurso em casa, no estudo ou no trabalho.',
    source: sources['visionimpairmentandblindness.html'],
  },
  'autismspectrumdisorder.html': {
    options: [
      ['Apoio à comunicação e à autonomia', 'A equipe pode construir objetivos com a pessoa e sua rede de apoio, adaptando o ambiente e a comunicação às necessidades do cotidiano.'],
    ],
    products: 'Pranchas e outros recursos de comunicação aumentativa e alternativa podem ajudar a expressar escolhas. A seleção depende das preferências e da forma de acesso da pessoa.',
    followup: 'Converse sobre quais recursos facilitaram a comunicação ou a participação e em quais situações ainda há barreiras.',
    source: ['Ministério da Saúde · Diretrizes de atenção à reabilitação no autismo', 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-pessoa-com-deficiencia/publicacoes/diretrizes-de-atencao-a-reabilitacao-da-pessoa-com-transtornos-do-espectro-do-autismo.pdf/view'],
  },
  'cerebralpalsy.html': {
    options: [
      ['Reabilitação orientada por objetivos', 'Fisioterapia, terapia ocupacional e fonoaudiologia podem participar conforme as necessidades de postura, movimento, atividades diárias e comunicação.'],
    ],
    products: 'Órteses, cadeiras de rodas e outros meios auxiliares de locomoção podem apoiar objetivos específicos. A equipe avalia medidas, posicionamento, adaptação e manutenção.',
    followup: 'Informe se o recurso facilita a atividade desejada e se aparecem desconforto ou dificuldades de ajuste.',
    source: sources['cerebralpalsy.html'],
  },
  'strokerehabilitation.html': {
    options: [
      ['Reabilitação após o AVC', 'A equipe pode trabalhar mobilidade, atividades diárias, fala e deglutição. O plano depende das habilidades afetadas e das prioridades da pessoa.'],
    ],
    products: 'Meios auxiliares de marcha, cadeira de rodas e órteses são exemplos que podem ser avaliados na reabilitação, conforme equilíbrio, mobilidade e segurança.',
    followup: 'Descreva quais atividades ficaram mais fáceis, onde há risco de queda e quais ajustes de apoio ainda são necessários.',
    source: sources['strokerehabilitation.html'],
  },
  'cysticfibrosis.html': {
    options: [
      ['Cuidado respiratório e nutricional', 'A equipe especializada pode combinar fisioterapia respiratória, acompanhamento nutricional e terapias dirigidas às manifestações da doença.'],
    ],
    products: 'Alfadornase e enzimas pancreáticas são exemplos para indicações diferentes. O protocolo também descreve moduladores de CFTR para grupos elegíveis.',
    followup: 'A equipe pode rever função pulmonar, infecções, estado nutricional, técnica de uso dos dispositivos e resposta ao tratamento.',
    source: sources['cysticfibrosis.html'],
  },
  'lupus.html': {
    options: [
      ['Controle da atividade do lúpus', 'A reumatologia adapta o plano aos órgãos afetados e à atividade da doença. O acompanhamento inclui avaliar efeitos indesejados e risco de infecção conforme a terapia.'],
    ],
    products: 'Hidroxicloroquina, corticoides e imunossupressores são exemplos de medicamentos discutidos no protocolo. As manifestações e o histórico de saúde influenciam a escolha.',
    followup: 'Combine quais sintomas e exames acompanhar. Pergunte quais avaliações de segurança são necessárias para o medicamento indicado.',
    source: sources['lupus.html'],
  },
  'highbloodpressure.html': {
    options: [
      ['Acompanhamento da pressão arterial', 'A atenção primária pode acompanhar as medidas, orientar mudanças de hábitos e avaliar se o tratamento com medicamentos é indicado.'],
    ],
    products: 'Anti-hipertensivos como diuréticos tiazídicos e bloqueadores do receptor da angiotensina são exemplos do protocolo. Para medidas fora da consulta, confirme com a equipe qual aparelho e tamanho de braçadeira são adequados.',
    followup: 'Leve as medidas registradas à equipe. Pergunte sobre a técnica de medição e os exames relacionados ao tratamento em uso.',
    source: ['Conitec · PCDT resumido da hipertensão arterial sistêmica', 'https://www.gov.br/conitec/pt-br/midias/protocolos/2026/pcdt-resumido/pcdt-resumido-da-hipertensao-arterial-sistemica'],
  },
};
