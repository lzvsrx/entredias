# EntreDias

O **EntreDias** é uma aplicação web em português para organizar o dia a dia de pessoas com deficiência, doenças raras, ileostomia e outras condições de saúde. A pessoa pode registrar o que combinou com sua equipe, acompanhar a rotina, preparar consultas e pesquisar fontes de saúde.

O projeto pertence a **Luiz Otavio Valenzi Sousa e Stéphanie Baganha Junqueira**.

**[Abrir o EntreDias](https://ed-projetosaude.pages.dev/)** · [Experimentar sem conta](https://entredias.projetodaia.workers.dev/app?local=1) · [Relatar um problema](https://github.com/lzvsrx/entredias/issues/new)

![Ilustração do EntreDias com uma lua sobre montanhas violetas e um lago ao anoitecer](site/assets/entredias-compartilhar.jpg)

## O que o EntreDias oferece

| Recurso | O que você pode fazer |
| --- | --- |
| Apresentação, cadastro e entrada | Conhecer o projeto, criar uma conta com chave de acesso ou experimentar o espaço no modo local. |
| Visão geral | Ver o progresso dos cuidados de hoje e abrir a rotina, o diário ou o plano. |
| Cadastro de acompanhamento | Registrar condições e diagnósticos informados, alergias, restrições, necessidades de apoio, responsáveis por área e orientações recebidas da equipe. |
| Jornada de cuidado | Registrar consultas, altas, exames, encaminhamentos, medicamentos, materiais, prevenção, reabilitação, visitas, apoio e tarefas. Filtrar os registros e ver os compromissos até a data de hoje. |
| Guias de prevenção e do SUS | Localizar a consulta oficial de serviços por município, acessar o Meu SUS Digital e explorar trilhas por fase da vida, condição e tipo de cuidado. |
| Rotina semanal | Adicionar e editar cuidados, escolher dias e horários opcionais, marcar o que foi feito e consultar as orientações registradas pela equipe. É possível ativar lembretes que aparecem com o site aberto a partir do horário escolhido. A conclusão vale para a data local. |
| Diário de saúde | Registrar o que aconteceu, em que data, como você se sentiu e como isso afetou seu dia. Permite editar, excluir e baixar os registros em texto. |
| Plano de cuidado | Reunir objetivos, contatos, orientações, perguntas para consulta, preferências de apoio e próximos passos. Oferece perguntas por tema, prévia e download do plano salvo. |
| Ficha de saúde | Registrar no plano os medicamentos em uso, alergias ou reações conhecidas e o contato de uma pessoa de confiança. |
| Resumo para consulta | Escolher separadamente o plano, a ficha de saúde, os cuidados semanais, as anotações de um período e os itens selecionados da jornada. Conferir a prévia e baixar em texto, imprimir ou salvar como PDF pelo navegador. |
| Lia, assistente virtual | Conversar por texto, abrir ações de cuidado e preparar rascunhos para revisão. Usa regras próprias em português. Os recursos de ditado e leitura dependem do suporte local a português no navegador ou aparelho. |
| Prancha de comunicação | Mostrar frases de atendimento com botões grandes, sem conta. Oferece leitura com voz local em português quando disponível. |
| Biblioteca de saúde | Buscar condições, protocolos do SUS, especialidades, fichas de tratamentos e referências internacionais. |

### Acompanhamento com a equipe

Depois de criar uma conta, o cadastro de acompanhamento abre como próxima etapa. Quem já tem conta pode encontrá-lo no menu **Acompanhamento**. Para cada responsável, é possível registrar nome, área, serviço ou contato, e o que a pessoa acompanha. Para cada orientação, informe a atividade, quando e como foi orientada, quem a passou e a data. A aba **Minha rotina** mostra esse registro tal como foi informado.

O titular pode gerar um link privado de uso único. Uma conta convidada usa a própria chave de acesso e pode editar apenas o cadastro compartilhado. O convite e o acesso expiram 24 horas após a criação, e o titular pode revogar antes. O site exibe a conta que salvou a última versão e não verifica inscrição profissional.

### Jornada, prevenção e apoio de cuidadores

Abra **Jornada de cuidado**, escolha um tipo de registro e informe os dados combinados com a equipe. Para preparar uma tarefa, use o botão do próximo passo de um registro e confira o rascunho antes de adicionar. A Lia pode abrir o formulário com o tipo selecionado para organizar uma alta, um encaminhamento ou uma reposição.

Em **Resumo para consulta**, marque os registros que deseja incluir e confira a prévia. Com conta, você pode criar um código de leitura para até 20 registros selecionados da jornada. A primeira conta convidada que usa o código fica vinculada à cópia. O titular pode ver quando houve abertura e revogar novas consultas. A cópia vence em 24 horas, é excluída na próxima limpeza automática do Worker e não acompanha alterações posteriores. Um arquivo impresso ou baixado fica sob controle de quem o recebeu. Apagar os registros da conta revoga os compartilhamentos da jornada.

O [guia de prevenção e serviços](https://ed-projetosaude.pages.dev/guias) liga ao CNES para pesquisar o município e ao Meu SUS Digital para consultar registros oficiais. O EntreDias armazena os dados informados pela própria pessoa. A consulta aos dados da RNDS é feita nas plataformas oficiais. [CNES](https://estabelecimentos.saude.gov.br/pages/estabelecimentos/consulta.jsp) · [Ministério da Saúde · RNDS](https://www.gov.br/saude/pt-br/composicao/seidigi/rnds)

### Acessibilidade

O EntreDias funciona por teclado, identifica os campos e oferece texto maior e alto contraste. No espaço de cuidado também há mais espaço entre letras e linhas, tela simples e respostas curtas. Ao disponibilizar uma voz local em português, o aparelho permite que o site leia a página ou uma resposta, com botão para interromper o áudio. Todas as respostas aparecem em texto. Preferências como Libras, instruções por escrito ou mais tempo para responder podem ser registradas no plano.

## Biblioteca de saúde

Veja os documentos usados em cada ficha e a origem dos catálogos na página de [Fontes e créditos](https://entredias.projetodaia.workers.dev/fontes). As fichas e as respostas sobre saúde também oferecem links para os materiais de referência.

O catálogo brasileiro reúne **177 temas e condições, 141 referências a protocolos do SUS, 55 especialidades médicas, 64 áreas de atuação e 9 guias complementares**. As **16 fichas em português** explicam quem pode acompanhar uma condição, quais opções a equipe pode avaliar e o que perguntar na consulta. O filtro **Tratamentos, produtos e recursos de cuidado** cobre as 16 fichas e permite buscar exemplos como metformina, imunoglobulina e bolsa coletora. As fichas descrevem finalidades, vias de uso quando pertinentes, opções sem medicamento e pontos de acompanhamento. Os demais temas do índice abrem as referências originais. [Saúde de A a Z](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z) · [Protocolos da Conitec](https://www.gov.br/conitec/pt-br/assuntos/avaliacao-de-tecnologias-em-saude/protocolos-clinicos-e-diretrizes-terapeuticas/pcdt) · [Especialidades do CFM](https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2026/2472_2026.pdf) · [Bulário da Anvisa](https://www.gov.br/anvisa/pt-br/sistemas/bulario-eletronico)

O catálogo internacional reúne **1.017 temas do MedlinePlus**, com **2.033 registros no total**, somando as versões em inglês e espanhol, consultados em 3 de dezembro de 2026. Algumas entradas também aceitam termos em português. Os artigos abrem na fonte, no idioma indicado. O índice só é baixado quando o filtro internacional é selecionado. A seção **Fontes internacionais** também reúne classificações, enciclopédias e diretrizes de outros sistemas de saúde. [MedlinePlus](https://medlineplus.gov/xml.html) · [OMS](https://www.who.int/health-topics) · [OPAS](https://www.paho.org/es/temas) · [Orphanet](https://www.orpha.net/pt/disease/encyclopedia) · [NHS](https://www.nhs.uk/tests-and-treatments/) · [NICE](https://www.nice.org.uk/guidance) · [Healthdirect](https://www.healthdirect.gov.au/health-topics)

A biblioteca tem cobertura parcial. Os materiais são educativos. A equipe de saúde define diagnóstico, medicamento, dose, duração e acompanhamento de cada pessoa. O assistente reconhece alguns termos de emergência, sem fazer triagem clínica. A referência de emergência exibida para o Brasil é o [SAMU 192](https://www.gov.br/saude/pt-br/composicao/saes/samu-192/).

## Contas, armazenamento e privacidade

- **Com conta**, rotina, diário, plano, jornada e preferências são sincronizados no banco privado Cloudflare D1. O cadastro de acompanhamento tem controle de acesso próprio.
- **Sem conta**, o espaço usa o armazenamento do navegador. Os dados ficam associados ao endereço e ao perfil do navegador. Em uma conta vazia, a pessoa pode copiar explicitamente seus registros locais do mesmo endereço.
- **Entrada por chave de acesso** usa WebAuthn e verificação pelo aparelho. O servidor guarda a chave pública e mantém a sessão em cookie HTTP-only. O PIN ou a biometria permanece no dispositivo. Após entrar, use **Acessibilidade → Chaves de acesso da conta** para cadastrar uma chave de reserva. Para adicionar uma chave, confirme uma que já está cadastrada. Para remover uma chave, confirme com outra que vai permanecer na conta. A remoção encerra as outras sessões. Ainda não há recuperação por e-mail.
- **Exclusão e exportação** estão disponíveis na interface. A pessoa pode apagar a rotina, o diário e o plano, ou excluir sua conta em **Acessibilidade**. O diário e o plano podem ser exportados em texto para consulta. A conversa com o assistente dura somente enquanto a página estiver aberta.

O site público é uma versão de testes. Use dados fictícios e mantenha informações pessoais e de saúde fora de prints e relatos públicos. [Recuperação operacional do D1](https://developers.cloudflare.com/d1/reference/time-travel/)

## Desenvolvimento local

### Modo local no Bazzite ou Linux

Com Python 3 instalado, rode na raiz do projeto e acesse **http://127.0.0.1:8000**.

```sh
bash iniciar.sh
```

Para usar outra porta, rode `bash iniciar.sh 8001`. Na apresentação, escolha **Experimentar sem conta**.

### Cadastro, entrada e banco local

Use **Node.js 22.12 ou superior**, npm e um navegador com suporte a chaves de acesso.

```sh
npm ci
npx wrangler d1 migrations apply APP_DB --local
npm run dev
```

Abra **http://localhost:8787**. O Wrangler usa um banco local separado da produção.

### Estrutura do repositório

| Caminho | Conteúdo |
| --- | --- |
| `site/` | Páginas, estilos, assistente de regras, biblioteca e interface de acompanhamento. |
| `server/` | API do Cloudflare Worker para contas, sincronização e acesso compartilhado. |
| `migrations/` | Esquema do banco D1 e suas atualizações. |
| `scripts/update-medlineplus.py` | Gera o índice internacional a partir do catálogo público do MedlinePlus. |
| `wrangler.jsonc` | Configuração do Worker, dos arquivos estáticos e do banco. |
| `link-curto/` | Arquivos do redirecionamento publicado no Cloudflare Pages. |
| `wrangler-link.jsonc` | Configuração do Worker que mantém o link curto anterior. |
| `.github/workflows/pages.yml` | Publicação da edição estática no GitHub Pages. |

Para atualizar o catálogo internacional, execute `python3 scripts/update-medlineplus.py`, confira a alteração em `site/international-topics.mjs` e publique a nova versão.

## Publicação e testes

A versão completa está no **Cloudflare Workers**. Para divulgação, use **[ed-projetosaude.pages.dev](https://ed-projetosaude.pages.dev/)**. O endereço curto encaminha para o endereço em que as contas e os dados locais funcionam. Para publicar o redirecionamento, execute `../node_modules/.bin/wrangler pages deploy . --project-name ed-projetosaude --branch main` na pasta `link-curto/` após instalar as dependências do projeto. O GitHub hospeda o código e mantém uma edição estática no GitHub Pages para uso no modo local. A publicação no Cloudflare é feita pelo Wrangler com acesso autorizado à conta. Para publicação automática no Cloudflare, é preciso conectar a branch `main` no painel **Workers & Pages → Settings → Builds**. [Integração com o GitHub](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/)

```sh
npm ci
npx wrangler d1 migrations apply APP_DB --remote
npm run deploy
```

Os testes realizados no Chrome incluíram criação de conta com chave simulada, entrada e saída, persistência e exclusão de registros, convite e revogação de acesso, exibição de orientações na rotina, filtros da biblioteca e layout com 320 px de largura.

## Ética em pesquisa e testes de acessibilidade

Consulte o [roteiro de verificação técnica, requisitos para estudos e referências de acessibilidade](docs/etica-e-acessibilidade.md).

O [regulamento editorial de tratamentos e produtos](https://ed-projetosaude.pages.dev/fontes#regulamento) reúne os critérios de publicação, as fontes e os caminhos para verificar produtos e dispositivos.
