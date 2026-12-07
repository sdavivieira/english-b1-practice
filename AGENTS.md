# English B1 Practice

@C:\Users\Micro\.codex\RTK.md

Ferramenta simples de revisão de inglês B1. Preserve o escopo aprovado: seleção por unidade/parte/variação, exercícios, explicações e erros da sessão. Não reintroduza dashboard, histórico, login ou retomada sem pedido.

React/TypeScript/Vite/Tailwind/HashRouter. Banco JSON tipado e validado com Zod. Mantenha regras de correção puras em `engine.ts` e componentes sem conhecimento de unidades específicas.

Adicione unidades criando JSON em `src/data/`; IDs globais únicos, partes locais únicas, A/B/C, gabaritos e explicações obrigatórios. Questões objetivas devem ter exatamente uma alternativa correta sem duplicatas. Para texto, enumere variantes válidas e verifique limite de palavras. Não tolere erros ortográficos por aproximação. Faça revisão linguística além de validação estrutural.

Consulte `docs/PEDAGOGICAL_ANALYSIS.md` para a estrutura confirmada. Referências a páginas só podem ser incluídas após confirmação. Não copie questões, PDFs ou áudios protegidos ao projeto público. `private/` deve permanecer fora do Git/build. Listening público usa texto original e voz sintética identificada.

Antes de concluir: `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e`, `npm run format:check`. Atualize ROADMAP e README com cobertura real. GitHub Pages usa base relativa e HashRouter. Não publique ou faça push sem autorização explícita. Sugira licença antes da primeira publicação.
