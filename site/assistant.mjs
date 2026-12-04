import { healthSources } from './health-sources.mjs';

const topics = [
  {
    match: /\b(imunidade|imunologic[ao]|imunossuprim\w*|imunodeficien\w*|autoimune|crie)\b/,
    sources: [healthSources.imune],
    answer: 'A imunidade pode ser afetada por condições e tratamentos diferentes. Guarde as orientações da sua equipe, anote mudanças para relatar e pergunte quais cuidados e vacinas se aplicam ao seu caso. O plano tem perguntas para ajudar a preparar essa conversa e a fonte do Ministério da Saúde sobre vacinação para grupos especiais.',
    brief: 'Anote o que sua equipe já orientou. Pergunte quais cuidados e vacinas são para você.',
    section: 'consulta',
    guide: 'imune',
  },
  {
    match: /\b(saude mental|psiquiatr\w*|ansiedade|depressao|bipolar\w*|esquizofrenia|panico|caps|psicolog\w*)\b/,
    sources: [healthSources.mental],
    answer: 'Se quiser, anote como você tem se sentido, como está o sono e o que mudou na rotina. No plano, registre quem acompanha você e quem procurar entre consultas. No SUS, a UBS e os CAPS fazem parte da rede de cuidado em saúde mental.',
    brief: 'Anote como você se sente. No plano, guarde quem pode ajudar. Você também pode perguntar na UBS sobre o cuidado em saúde mental.',
    section: 'consulta',
    guide: 'mental',
  },
  {
    match: /\b(ileostomia|iliostomia|estomia|ostomia|estoma|bolsa coletora)\b/,
    sources: [healthSources.estomia],
    answer: 'Para organizar sua rotina com a ileostomia, anote os materiais que sua equipe indicou e quando precisa repor cada item. No diário, registre mudanças na bolsa, no efluente ou na pele ao redor do estoma para relatar à equipe.\n\nNa consulta, pergunte quais mudanças exigem contato e com quem falar fora do horário. Se algo mudou e preocupa você agora, procure orientação da equipe que acompanha sua estomia.',
    brief: 'Anote mudanças na bolsa ou na pele. Veja com a equipe quais materiais usar e onde buscar mais.',
    section: 'diario',
  },
  {
    match: /\b(rar[ao]s?|genetic[ao]s?)\b/,
    sources: [healthSources.rara],
    answer: 'Monte uma linha do tempo com os primeiros sintomas, exames, consultas e mudanças no dia a dia. Se você já tem diagnóstico, anote o nome conforme consta no laudo.\n\nPara a próxima consulta, leve suas duas dúvidas mais importantes e pergunte quem coordena o acompanhamento entre especialidades.',
    brief: 'Anote quando tudo começou. Leve os exames e as dúvidas para a consulta.',
    section: 'diario',
  },
  {
    match: /\b(surdez|surd[ao]s?|auditiv[ao]s?|libras|fala|comunicacao|nao verbal)\b/,
    sources: [healthSources.auditory],
    answer: 'No plano de cuidado, registre como prefere se comunicar. Pode ser por Libras, texto, pranchas de comunicação ou outra forma que você usa. Antes da consulta, peça à equipe que confirme como vai oferecer esse apoio e como você pode tirar dúvidas depois.',
    section: 'consulta',
  },
  {
    match: /\b(cegueira|ceg[ao]s?|visual|baixa visao|leitor de tela)\b/,
    sources: [healthSources.visual],
    answer: 'Você pode registrar no plano como prefere receber informações, por exemplo em texto compatível com leitor de tela, áudio ou letra ampliada. Antes de ir ao atendimento, pergunte como funciona a chegada e como identificar quem vai atender você.',
    section: 'consulta',
  },
  {
    match: /\b(mobilidade|cadeira de rodas|deficiencia fisica|amputacao|andador)\b/,
    sources: [healthSources.acesso],
    answer: 'Antes de um atendimento, pergunte sobre o trajeto desde a entrada, o banheiro acessível e o espaço para seu equipamento. Anote no plano se precisa de ajuda em alguma etapa e como prefere recebê-la.',
    section: 'consulta',
  },
  {
    match: /\b(autis\w*|neurodiverg\w*|intelectual|sensorial|aprendizagem|cognitiv[ao]s?)\b/,
    sources: [healthSources.autism],
    answer: 'No plano, descreva o que ajuda você durante um atendimento. Você pode pedir instruções em etapas, tempo para responder, uma espera em local mais tranquilo ou a presença de alguém de sua escolha.',
    section: 'consulta',
  },
  {
    match: /\b(deficiencias?|acessibilidade|apoio|barreiras?)\b/,
    sources: [healthSources.acesso],
    answer: 'Escolha uma atividade que você quer tornar mais acessível. Anote o que dificulta a tarefa e o apoio que funciona para você. No plano de cuidado, há um espaço para escrever como prefere receber apoio e levar essa informação à equipe.',
    section: 'consulta',
  },
  {
    match: /\b(consulta|consultas|exames?|perguntas|acompanhamento|plano de cuidado|orientacoes)\b/,
    answer: 'Para preparar sua consulta, escreva o que motivou a visita, quando começou e como afeta sua rotina. Separe a lista de medicamentos em uso e os exames que sua equipe solicitou.\n\nPerguntas para levar\n• O que devo acompanhar até o retorno?\n• Em quais situações devo entrar em contato e por qual canal?\n• Quando e com quem devo agendar a próxima avaliação?',
    section: 'consulta',
  },
  {
    match: /\b(rotina|lembrete|lembretes|agenda|horarios?|tarefas?|cuidados?|organizar)\b/,
    answer: 'Na sua lista diária, registre cada cuidado já combinado com sua equipe. Dê um nome fácil de reconhecer e, se fizer sentido, coloque o horário. Marque cada item conforme for concluído.',
    section: 'rotina',
  },
  {
    match: /\b(diario|anotar|registro|registrar|como foi meu dia|sintomas?|relato|mudanca)\b/,
    answer: 'No seu diário, escreva o que aconteceu, quando começou e como afetou sua rotina. Você pode baixar os registros para levar à próxima consulta. Se o sintoma é novo, está piorando ou preocupa você, entre em contato com sua equipe de saúde.',
    section: 'diario',
  },
];

export function respond(message, context = null, simple = false) {
  const query = message.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  if (/\b(emergencia|urgencia|192|dor no peito|falta de ar|sem ar|nao consigo respirar|desmaio|desmaiou|convulsao|perda de consciencia|sangramento intenso|quero morrer|quero me matar|vou me matar|me machucar|suicidio|tentei me matar)\b/.test(query)) {
    return { answer: 'Se há uma emergência acontecendo agora, acione o SAMU pelo 192 no Brasil. Em outro país, use o número local de emergência. Siga as instruções do serviço de emergência.', emergency: true, sources: [healthSources.samu] };
  }
  if (/^(?:anote|registre) no diario\s*:\s*\S/.test(query)) {
    return {
      answer: 'Posso levar esse texto para o diário. Abra o rascunho, revise e salve quando estiver pronto.',
      section: 'diario',
      draft: message.slice(message.indexOf(':') + 1).trim(),
    };
  }
  if (/\b(jornada de cuidado|alta hospitalar|registro de alta|encaminhamento pendente|reposicao de material|retorno pendente)\b/.test(query)) {
    const journeyType = /\balta\b/.test(query) ? 'alta' : /\bencaminhamento\b/.test(query) ? 'encaminhamento'
      : /\breposicao\b/.test(query) ? 'material' : 'consulta';
    return {
      answer: 'Na jornada você pode guardar o que foi combinado, a data, o responsável e o próximo passo. Abra o registro, confira as informações e salve quando estiver pronto.',
      section: 'jornada', journeyType, context,
    };
  }
  if (/\b(doses?|dosagem|quantos mg|posologia|prescricao|diagnosticar|diagnostico|que doenca|o que eu tenho|remedios?|medicamentos?|tomar|suspender|parar de|cura|tratar|tratamentos?|posso comer|o que comer)\b/.test(query)) {
    return { answer: 'Para decisões de tratamento, diagnóstico, alimentação ou medicamentos, consulte a equipe que conhece seu histórico. Na Biblioteca de saúde você encontra protocolos do SUS e pode pesquisar pelo nome da condição.', section: 'biblioteca', sources: [healthSources.pcdt] };
  }
  if (/^(?:oi|ola|bom dia|boa tarde|boa noite)(?:[ ,]+lia)?[!.?\s]*$/.test(query)) {
    return { answer: 'Olá! Sou a Lia. Quer organizar a rotina, contar como foi seu dia ou preparar uma consulta?', context };
  }
  if (/^(obrigad[oa]|valeu|agradeco)[!.?\s]*$/.test(query)) {
    return { answer: 'De nada! Podemos continuar de onde paramos quando você quiser.', context };
  }
  if (/^quem (e voce|voce e|e lia)[!.?\s]*$/.test(query)) {
    return { answer: 'Sou a Lia, personagem virtual do EntreDias. Posso ajudar você a organizar seus cuidados e preparar uma conversa com sua equipe.', context };
  }
  if (/\b(medic[oa]s?|especialidades?|especialistas?|protocolos?|biblioteca|cid|quem cuida|quem acompanha)\b/.test(query)) {
    return { answer: 'Na Biblioteca de saúde, você pode pesquisar especialidades e áreas de atuação reconhecidas pelo CFM, além de doenças e protocolos do SUS.', section: 'biblioteca', sources: [healthSources.cfm, healthSources.pcdt] };
  }
  const topic = topics.find(item => item.match.test(query));
  const selected = topic ?? (/\b(como|exemplo|mais|o que)\b/.test(query) ? topics[context] : null);
  if (selected) {
    const answer = simple ? selected.brief ?? selected.answer.split(/(?<=\.)\s/, 2).join(' ') : selected.answer;
    return { ...selected, answer, context: topics.indexOf(selected) };
  }
  return { answer: simple
    ? 'O que você quer fazer? Escolha um dos botões abaixo da conversa.'
    : 'Posso ajudar com a rotina, o diário ou a próxima consulta. Para pesquisar uma condição, abra a Biblioteca de saúde.', section: 'biblioteca' };
}
