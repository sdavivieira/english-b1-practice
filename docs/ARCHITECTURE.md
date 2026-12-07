# Arquitetura

Aplicação estática React + TypeScript + Vite, Tailwind CSS e estilos próprios. React Router usa fragmentos de URL. Banco JSON validado por Zod. Sem backend ou serviços obrigatórios.

- `src/App.tsx`: seleção, resumo, sessão de exercícios e revisão dos erros da sessão.
- `src/styles.css`: tokens claro/escuro, componentes e responsividade.
- `src/types.ts`: contrato das unidades, partes e questões.
- `src/data/`: conteúdos autorais; carregamento automático dos arquivos JSON.
- `src/engine.ts`: correção determinística e normalização.
- `src/schema.ts`: integridade estrutural e consistência dos gabaritos.
- `tests/`: regras de correção, banco e testes ponta a ponta.

A sessão não é persistida por decisão de escopo. O estado de questões é recriado ao iniciar outra parte ou variação. Revisar erros inicia uma rodada com as questões erradas, sem reivindicar domínio pedagógico com base em um único acerto. A preferência de tema é independente da sessão.

Listening usa SpeechSynthesis, quando disponível, sobre textos inéditos. Transcrição permite estudar em ambientes sem voz. Texto não é exibido como resposta antecipada, mas pode ser aberto pelo aluno para leitura de apoio.

O site é uma ferramenta de estudo, não uma aplicação de avaliação segura. O banco e os gabaritos são públicos dentro do bundle estático; não existe promessa de impedir consulta ao código.
