# EntreDias

Aplicação web em português para organizar o dia a dia de pessoas com deficiência, doenças raras, ileostomia e outras condições de saúde. A lista de cuidados, o diário e o plano aceitam qualquer condição. O assistente oferece ajuda para preparar consultas, descrever mudanças e identificar necessidades de acessibilidade.

## Testar com usuários

Abra a [apresentação do EntreDias](https://entredias.projetodaia.workers.dev/). Depois, selecione **Criar minha conta**, **Entrar** ou **Experimentar sem conta**. O cadastro usa uma chave de acesso do aparelho ou do navegador. Use dados fictícios durante o teste público e remova informações pessoais dos relatos no GitHub Issues.

## Executar no Bazzite

Para experimentar o modo local, rode `bash iniciar.sh` e acesse http://127.0.0.1:8000. Para testar cadastro e entrada, use Node.js e rode:

```sh
npm ci
npx wrangler d1 migrations apply APP_DB --local
npm run dev
```

Abra http://localhost:8787 para testar a chave de acesso. O banco local de desenvolvimento fica separado do D1 publicado.

## Publicação

O Cloudflare Workers entrega as páginas e a API. As migrações são versionadas em `migrations/`. Para publicar na conta autorizada:

```sh
npm ci
npx wrangler d1 migrations apply APP_DB --remote
npm run deploy
```

O código fica no GitHub. Para publicação automática na Cloudflare, conecte o Worker ao repositório e configure a branch `main` em **Workers & Pages → Settings → Builds**. O GitHub Pages serve a edição estática, com o modo local. [Integração com GitHub](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/)

## Como funciona

- O assistente usa um motor próprio de regras em `site/assistant.mjs`. Ele reconhece assuntos em português, retorna respostas preparadas para cada finalidade e mantém contexto simples entre mensagens. O alcance é limitado aos temas implementados.
- A rotina é uma lista diária. A marcação de conclusão vale para a data local, e os horários são informativos. A aplicação não envia notificações.
- O plano de cuidado reúne o contato de referência, as orientações recebidas, as perguntas para a consulta e as preferências de apoio. Pode ser baixado em texto para compartilhar com quem você escolher.
- O diário permite criar, excluir e baixar registros em texto. Em uma conta, a rotina, o diário, o plano e as preferências são sincronizados no D1. No modo local, ficam neste navegador. A conversa dura enquanto a página estiver aberta. O arquivo baixado é uma cópia de leitura.
- A interface oferece navegação por teclado, texto maior, alto contraste e leitura de respostas quando o navegador dispõe de uma voz local em português.
- O conteúdo apoia a organização do cuidado. A avaliação de sintomas e as decisões sobre diagnóstico, medicação e tratamento cabem à equipe de saúde. A regra de emergência cobre alguns termos e não funciona como triagem clínica. A referência brasileira é o [SAMU 192](https://www.gov.br/saude/pt-br/composicao/saes/samu-192/).

## Biblioteca de saúde

O índice local reúne 177 temas e condições, incluindo o glossário Saúde de A a Z do Ministério da Saúde, e 141 referências da lista de Protocolos Clínicos e Diretrizes Terapêuticas da Conitec. A busca também inclui as 55 especialidades e as 64 áreas de atuação das listas A e B da Resolução CFM nº 2.472/2026. Os dados foram consultados em 3 de dezembro de 2026. A busca funciona no navegador. Os links abrem os documentos originais, que podem receber atualizações.

A CID da OMS e o catálogo Orphanet ampliam a consulta além do índice local. Os protocolos descrevem o cuidado previsto para as condições que cobrem. A biblioteca não define qual tratamento ou especialista é indicado para uma pessoa.

## Acessibilidade e registros

Use **Ajustar leitura** para ativar alto contraste, texto maior, espaçamento e tela simples com respostas mais curtas. As funções principais podem ser usadas pelo teclado. Quando o aparelho oferece voz local em português, o site mostra os controles para ouvir a tela ou a resposta e interromper o áudio. As respostas continuam disponíveis em texto. Para pedir comunicação por Libras ou outro apoio, anote a preferência no plano.

A rotina permite escolher dias da semana e editar o cuidado. O diário permite registrar data, como você se sentiu e impacto na rotina, com edição e exportação em texto. O plano reúne objetivos do usuário e cuidados combinados com a equipe. Ele oferece perguntas por tema, prévia antes de salvar e exportação do plano salvo. Essas funções servem para registrar e organizar informações, sem definir um tratamento individual.

## Contas e sincronização

A entrada usa WebAuthn com verificação no aparelho. O servidor guarda a chave pública e mantém uma sessão em cookie HTTP-only. O PIN e a biometria ficam com o dispositivo. Para entrar em outro aparelho, use uma chave já sincronizada pelo seu provedor ou um dispositivo que tenha acesso à mesma chave. Esta versão não oferece recuperação por e-mail.

Ao entrar em uma conta vazia, a tela de acessibilidade permite copiar explicitamente registros do modo local do mesmo endereço. O navegador mantém os dados de cada domínio separados. Em **Acessibilidade**, a pessoa pode apagar os registros ou excluir sua conta. O banco usa recuperação para incidentes de operação. [Política de recuperação do D1](https://developers.cloudflare.com/d1/reference/time-travel/)

## Cadastro de acompanhamento

Após criar a conta, abra o cadastro para registrar condições informadas, alergias, necessidades de apoio, responsáveis por área e orientações da equipe com autoria e data. Os cuidados registrados aparecem em **Minha rotina**, preservando o texto e a frequência informados.

O titular pode gerar um link privado de uso único para uma conta convidada, com acesso por até 24 horas desde a criação e opção de revogar antes. A permissão permite consultar e editar somente o cadastro de acompanhamento compartilhado. A conta convidada não tem acesso ao diário, ao plano, às preferências ou aos demais registros. O EntreDias registra o nome da conta que salvou a última versão. O aplicativo não verifica inscrição profissional nem cria prescrições. Use dados fictícios no teste público.

### Fichas por condição

Na biblioteca, selecione **Fichas por condição**. Cada ficha descreve os profissionais que podem participar, exemplos de opções de cuidado, uma pergunta para a próxima consulta e a fonte oficial. As fichas são educativas. Registre o cuidado definido pela própria equipe em **Acompanhamento**, com autoria e data, para aparecer na rotina.

### Catálogo internacional

Na Biblioteca, selecione **MedlinePlus internacional (inglês e espanhol)**. O índice foi gerado a partir do [catálogo público da Biblioteca Nacional de Medicina dos EUA](https://medlineplus.gov/xml.html). Ele reúne títulos, sinônimos de busca e links para as páginas originais. Algumas condições também têm termos de busca em português. O arquivo internacional só é baixado quando esse filtro é aberto.

Para atualizar o índice a partir da fonte, execute `python3 scripts/update-medlineplus.py`, confira os resultados e publique a atualização. A seção **Fontes internacionais** oferece acesso à OMS, à OPAS, à Orphanet e a catálogos de outros países.

### Medicamentos e tratamentos detalhados

O filtro **Medicamentos e tratamentos detalhados** mostra fichas com exemplos de opções citadas em protocolos e linhas de cuidado, a finalidade das opções, como a equipe acompanha e links para as fontes. Também é possível buscar pelo nome de algumas opções, como metformina. As fichas não definem doses, duração ou combinações para uma pessoa. O esquema determinado pela equipe pode ser registrado em **Acompanhamento**.
