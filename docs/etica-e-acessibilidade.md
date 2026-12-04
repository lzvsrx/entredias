# Ética em pesquisa e acessibilidade no EntreDias

## Uso do produto e pesquisa

O teste técnico usa contas e registros fictícios em ambiente local. O cadastro serve para usar o produto. O EntreDias não tem inscrição em estudo, formulário de consentimento de pesquisa nem um fluxo que copie os registros para pesquisa.

Para um estudo com pessoas, defina o protocolo e consulte o Comitê de Ética em Pesquisa da instituição sobre o enquadramento e a submissão antes de recrutar participantes ou usar seus registros. Descreva objetivos, critérios de inclusão, riscos, benefícios, responsáveis, canais de contato e procedimento de retirada. Preveja materiais de consentimento acessíveis, participação voluntária e alternativas de comunicação escolhidas pelas pessoas participantes. A decisão ética cabe à instância competente. [Lei nº 14.874/2024](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14874.htm) · [Decreto nº 12.651/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12651.htm) · [Instância Nacional de Ética em Pesquisa](https://www.gov.br/saude/pt-br/composicao/orgaos-colegiados/inaep)

Dados de saúde são dados pessoais sensíveis. Antes de qualquer estudo, documente as finalidades e a base legal aplicável, quem pode acessar os dados, o período de retenção e a forma de descarte. Evite coletar informações que o protocolo não precise. Mantenha registros do produto separados dos dados de pesquisa. [LGPD, em especial arts. 5º, 6º e 11](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)

## Roteiro de verificação técnica

| Verificação | Como reproduzir com dados fictícios |
| --- | --- |
| Acesso privado | Abra o acompanhamento sem sessão e confirme a recusa. Na API, confirme o cabeçalho `Cache-Control: no-store`. Crie duas contas de teste e confirme que uma não consegue abrir o cadastro da outra sem convite. |
| Compartilhamento limitado | Gere um convite com a primeira conta, aceite com a segunda e tente usar o mesmo código novamente. Revogue o acesso e confira se a segunda conta perde leitura e gravação. |
| Edição concorrente | Abra o mesmo cadastro em duas abas, salve em uma e tente salvar a versão antiga na outra. Verifique se a versão mais recente continua salva. |
| Exclusão | Exclua a conta fictícia e confirme que a sessão perde acesso ao acompanhamento. |
| Prancha de comunicação | Chegue à área principal pelo link de salto. Ative uma frase com teclado, confira a mensagem e limpe. Confirme que o foco retorna à primeira opção, que recarregar limpa a frase e que escolher frases não grava dados nem dispara requisições. |
| Texto e navegação | Abra a apresentação, fontes, entrada, cadastro, prancha e as oito áreas do espaço de cuidado. Rode axe-core para WCAG 2.2 A/AA, observe a ordem de foco e confirme a ausência de rolagem horizontal a 320 e 390 pixels. Confira os ajustes combinados nas telas públicas. |

A automação detecta parte das barreiras. Uma avaliação complementar deve incluir leitores de tela em computador e celular, voz local em português, ampliação, ajustes de fonte, navegação por acionador e tarefas realizadas por pessoas com diferentes necessidades de acesso. Priorize validar se os símbolos da prancha são entendidos, se as instruções têm palavras familiares e se é fácil recuperar-se de erros. A participação em pesquisa deve seguir o processo ético aplicável. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [W3C sobre avaliação com pessoas com deficiência](https://www.w3.org/WAI/test-evaluate/involving-users/)

## Referências de interação

A prancha usa frases curtas, botões grandes com símbolo e texto, mensagem ampliada e leitura opcional. É um apoio para mostrar o que a pessoa deseja comunicar durante um atendimento. O W3C orienta instruções curtas em sequência, e a ASHA descreve pranchas e síntese de voz entre os recursos de comunicação aumentativa e alternativa. [Instruções passo a passo do W3C](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o4p07-step-instructions/) · [Recursos de comunicação da ASHA](https://www.asha.org/practice/communication-access/communication-aids/)
