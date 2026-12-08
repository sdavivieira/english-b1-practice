# English B1 Practice

Revisão direta para a prova de inglês: escolha a unidade, a parte e a variação; responda, confira a explicação e refaça os erros da sessão.

[Abrir revisão no GitHub Pages](https://sdavivieira.github.io/english-b1-practice/) · [Ver execuções do GitHub Actions](https://github.com/sdavivieira/english-b1-practice/actions/workflows/deploy.yml)

## Executar

Requer Node.js 22.12+ (testado com Node 24) e npm.

```sh
npm ci
npm run dev
```

Abra o endereço Local informado pelo Vite. No Windows, `iniciar.cmd` instala dependências ausentes e inicia o servidor local. Feche o terminal para encerrá-lo.

Também é possível usar a cópia independente `dist/revisao-offline.html` com um duplo clique, sem instalar nada. Para regerá-la após alterações: `npm run export:offline`. Ela contém a aplicação e as 360 questões no mesmo arquivo; não há retomada de sessão.

## Escopo desta versão

- Unidades 1–12. As unidades 1 e 2 usam a apostila e os guias de revisão; as demais também têm provas locais disponíveis.
- Cinco partes por unidade; três variações A/B/C com duas questões por parte: 360 questões autorais.
- Sessões curtas de revisão, **não reproduções completas das provas de 40 questões**.
- Nas unidades 1 e 2, as cinco partes são uma organização de revisão da plataforma; não se afirma ter confirmado a estrutura de provas ausentes.
- Listening com textos inéditos e voz sintética do navegador, identificada na tela. A disponibilidade de vozes e eventual acesso à rede depende do navegador/sistema. Há transcrição alternativa.
- Vocabulário, completar palavras, gramática em contexto e transformação de frases.
- Correção determinística, explicações em português e resumo do conteúdo.
- Revisão dos erros da sessão, temas claro/escuro e layout responsivo.

Sem contas, servidor de aplicação, APIs pagas, painel, análises, histórico ou função de continuar de onde parou. A sessão fica em memória; atualizar a página ou sair da sessão a reinicia. Somente a preferência de tema é salva no navegador. IndexedDB e Recharts foram omitidos porque o usuário retirou histórico e estatísticas do escopo.

## Verificar

```sh
npm test
npm run lint
npm run build
npm run test:e2e
npm run format:check
```

Os testes de navegador usam Microsoft Edge instalado no Windows. No CI usam Chromium instalado pelo Playwright. Verificam escolha das partes, correção, conclusão, revisão de erros, entrada textual, navegação e layout móvel.

Em ambientes Windows que bloqueiam localhost, faça o build e defina `B1_OFFLINE_TEST=1` antes de executar os testes: o Playwright entrega os arquivos reais de `dist` por interceptação de requisições do navegador. Se precisar usar o navegador de testes em vez do Edge, defina `PLAYWRIGHT_BROWSERS_PATH` e execute `npx playwright install chromium --only-shell` nesse mesmo ambiente. Isso não altera o funcionamento da aplicação.

## Conteúdo

Os JSON em `src/data/` contêm unidades, partes, resumos e questões. O schema em `src/schema.ts` valida o banco no carregamento e nos testes. IDs de questões devem ser globalmente únicos. Cada parte precisa ter A, B e C. A inclusão de um JSON de unidade é descoberta automaticamente, sem alterar componentes.

Para adicionar uma questão, use `src/types.ts`, forneça gabarito, explicação, regra e exemplo e execute os testes. `answers` lista somente alternativas linguisticamente válidas. A correção ignora caixa e espaços extras e normaliza apóstrofos tipográficos; não faz comparação aproximada de grafia. Contrações só são aceitas se cadastradas. Transformações respeitam `maxWords` e, quando aplicável, `requiredWord`. Respostas não previstas devem ser conferidas e corrigidas no JSON; a aplicação não inventa uma avaliação inteligente.

## Materiais e privacidade

Nenhum PDF, áudio ou questão original é distribuído. A análise em `docs/PEDAGOGICAL_ANALYSIS.md` registra apenas estrutura, conteúdos e limitações. Os arquivos originais não foram alterados. `private/` está ignorada pelo Git e não é importada pelo build. O projeto não é produto oficial da Cambridge.

## Publicação com GitHub Actions

O projeto usa `HashRouter` e `base: './'` para GitHub Pages. No repositório, selecione **Settings → Pages → GitHub Actions**. Execute manualmente o workflow `Deploy Pages`. Não há publicação automática por push. O workflow executa testes, lint, formatação, build com arquivo offline e testes de navegador sobre o build de produção antes do deploy.

Sugestão de licença: MIT para código e exercícios autorais. Enquanto a licença não for escolhida pelo proprietário, este repositório não concede licença de uso ou redistribuição. Não foi atribuída licença a materiais de terceiros.

Consulte `docs/ARCHITECTURE.md` e `docs/ROADMAP.md` para limites e expansão.
