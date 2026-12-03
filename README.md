# EntreDias

Aplicação web em português para organizar o dia a dia de pessoas com deficiência, doenças raras, ileostomia e outras condições de saúde. A lista de cuidados, o diário e o plano aceitam qualquer condição. O assistente oferece ajuda para preparar consultas, descrever mudanças e identificar necessidades de acessibilidade.

## Executar no Bazzite

Abra o terminal na pasta do projeto e execute:

```sh
bash iniciar.sh
```

Com o terminal aberto, acesse http://127.0.0.1:8000 no Chrome ou Firefox. O script usa o Python 3 do sistema e só aceita conexões locais. Se a porta estiver ocupada, execute `bash iniciar.sh 8001` e use o endereço que o script mostrar. Para continuar acessando os mesmos registros, use o mesmo navegador, perfil e endereço, incluindo a porta.

## Hospedar

O projeto usa HTML, CSS e JavaScript, sem compilação, banco de dados ou chave de API. No GitHub, selecione **Settings → Pages → Source → GitHub Actions**. O fluxo **Publicar EntreDias** envia a pasta `site/` ao GitHub Pages em cada atualização dessa pasta na branch `main`. Também pode ser executado manualmente em **Actions**. O endereço publicado aparece em **Settings → Pages**. [Documentação do GitHub Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

### Cloudflare Workers

O arquivo `wrangler.jsonc` publica a pasta `site/` na raiz do Worker `entredias`. No painel **Workers & Pages**, crie um Worker a partir do repositório GitHub `lzvsrx/entredias`, com a branch de produção `main` e o comando de publicação `npx wrangler@4.170.0 deploy`. Não é necessário definir um comando de compilação. Com a integração habilitada, atualizações da branch disparam a publicação automaticamente. [Integração com GitHub](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/)

Para testar a configuração localmente, use `npx wrangler@4.170.0 dev`. Uma conta Cloudflare com acesso ao Worker é necessária para publicar. O endereço de produção aparece no painel.

Os registros que já existem no navegador ficam vinculados ao endereço do GitHub Pages. Ao mudar de endereço, o navegador abre um espaço de armazenamento separado. O diário e o plano podem ser baixados em texto a partir do endereço antigo.

## Testar com usuários

Compartilhe o endereço do GitHub Pages e use dados fictícios durante os testes. Peça que a pessoa adicione um cuidado, salve uma anotação, pesquise uma condição na biblioteca e experimente texto maior e alto contraste. Para registrar um problema, use a aba **Issues** com o navegador, a página e os passos para reproduzi-lo. Remova informações pessoais e de saúde de prints e relatos.

## Como funciona

- O assistente usa um motor próprio de regras em `site/assistant.mjs`. Ele reconhece assuntos em português, retorna respostas preparadas para cada finalidade e mantém contexto simples entre mensagens. O alcance é limitado aos temas implementados.
- A rotina é uma lista diária. A marcação de conclusão vale para a data local, e os horários são informativos. A aplicação não envia notificações.
- O plano de cuidado reúne o contato de referência, as orientações recebidas, as perguntas para a consulta e as preferências de apoio. Pode ser baixado em texto para compartilhar com quem você escolher.
- O diário permite criar, excluir e baixar registros em texto. A rotina, o diário e as preferências ficam no armazenamento local do navegador. A conversa dura enquanto a página estiver aberta. Os registros não são sincronizados ou copiados para um servidor. O arquivo baixado é uma cópia de leitura.
- A interface oferece navegação por teclado, texto maior, alto contraste e leitura de respostas quando o navegador dispõe de uma voz local em português.
- O conteúdo apoia a organização do cuidado. A avaliação de sintomas e as decisões sobre diagnóstico, medicação e tratamento cabem à equipe de saúde. A regra de emergência cobre alguns termos e não funciona como triagem clínica. A referência brasileira é o [SAMU 192](https://www.gov.br/saude/pt-br/composicao/saes/samu-192/).

## Biblioteca de saúde

O índice local reúne 177 temas e condições, incluindo o glossário Saúde de A a Z do Ministério da Saúde, e 141 referências da lista de Protocolos Clínicos e Diretrizes Terapêuticas da Conitec. A busca também inclui as 55 especialidades e as 64 áreas de atuação das listas A e B da Resolução CFM nº 2.472/2026. Os dados foram consultados em 3 de dezembro de 2026. A busca funciona no navegador. Os links abrem os documentos originais, que podem receber atualizações.

A CID da OMS e o catálogo Orphanet ampliam a consulta além do índice local. Os protocolos descrevem o cuidado previsto para as condições que cobrem. A biblioteca não define qual tratamento ou especialista é indicado para uma pessoa.

## Acessibilidade e registros

Use **Ajustar leitura** para ativar alto contraste, texto maior, espaçamento e tela simples com respostas mais curtas. As funções principais podem ser usadas pelo teclado. Quando o aparelho oferece voz local em português, o site mostra os controles para ouvir a tela ou a resposta e interromper o áudio. As respostas continuam disponíveis em texto. Para pedir comunicação por Libras ou outro apoio, anote a preferência no plano.

A rotina permite escolher dias da semana e editar o cuidado. O diário permite registrar data, como você se sentiu e impacto na rotina, com edição e exportação em texto. O plano reúne objetivos do usuário e cuidados combinados com a equipe. Ele oferece perguntas por tema, prévia antes de salvar e exportação do plano salvo. Essas funções servem para registrar e organizar informações, sem definir um tratamento individual.

## Contas e sincronização

O GitHub armazena o código e publica o site. A publicação atual contém o site estático. A configuração do Cloudflare Workers permite acrescentar uma API e um banco privado em uma próxima etapa. O teste atual usa armazenamento local no navegador, sem conta ou sincronização entre aparelhos. Use dados fictícios.

Para oferecer cadastro e sincronização em uma versão futura, a aplicação precisa de um serviço de identidade e um backend com banco privado. A API precisa verificar a sessão e o dono do registro em cada acesso, e a produção precisa de controles de segurança, exclusão e recuperação de dados. Dados de usuários e credenciais devem ficar fora do repositório, dos artefatos e dos logs de publicação. [Limites do GitHub Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/github-pages-limits)
