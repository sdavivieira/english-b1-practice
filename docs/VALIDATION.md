# Validação completa — English B1 Practice

Conferência final em 07/12/2026.

| Verificação                                                    | Resultado                                            |
| -------------------------------------------------------------- | ---------------------------------------------------- |
| Vitest: correção, normalização, limites, alternativas e schema | 70 testes passaram                                   |
| Playwright: fluxos em computador e celular                     | 54 testes passaram                                   |
| ESLint                                                         | Sem erros                                            |
| Prettier                                                       | Sem divergências                                     |
| TypeScript + build de produção                                 | Concluídos                                           |
| Arquivo independente aberto por file://                        | Funcionou, sem erros de JavaScript                   |
| Inspeção visual                                                | Início, correção e celular em tema escuro conferidos |

Os testes Playwright utilizaram Chromium Headless Shell e o build real servido por interceptação local de requisições. O ambiente de execução bloqueou o acesso a localhost e a inicialização do Edge instalado, então a execução automatizada não dependeu dessas duas condições. A configuração convencional de servidor Vite continua disponível para uso local e CI.

Foram verificadas todas as 60 partes nos dois tamanhos de tela, escolha de unidade/variação, resumo, bloqueio de envio vazio, correção certa/errada, conclusão, repetição dos erros, reinício após recarregar, tema persistido, teclado e rota inválida. O modo celular é uma emulação de viewport no Chromium, não um teste em iPhone físico/Safari.

A voz sintética depende das vozes instaladas e dos recursos do navegador. O rótulo e a transcrição foram testados; não se afirma validação auditiva de todas as vozes ou dos áudios originais.

As 360 questões passaram por revisão de conteúdo e checagens estruturais. Foram corrigidas alternativas ambíguas, equivalências imprecisas e variantes textuais válidas. Isso não implica cobertura exaustiva do livro: cada sessão contém dois itens de revisão.

O build emitiu avisos de anotação em uma dependência e tamanho do bundle, sem falha de compilação. O arquivo independente tem aproximadamente 590 KB. Nenhum material original foi incluído no build. Essa validação local antecedeu o primeiro envio ao GitHub.

## Auditoria ampliada

Todas as 180 sessões foram concluídas e as 360 questões respondidas em cada tamanho de tela: 360 sessões concluídas e 720 respostas verificadas no total. A suíte agora contém 54 testes de navegador. Após o último ajuste visual do link de acesso por teclado, os quatro testes de teclado/ampliação foram repetidos e passaram.

Casos adicionais: armazenamento bloqueado; ausência, falha e cancelamento da síntese de voz; respostas com mil caracteres e marcação HTML; arquivo independente sem requisições HTTP da aplicação; variantes linguísticas aceitas; tela de 320 pixels com texto ampliado a 200%; retorno à parte e variação escolhidas; repetição de erros em múltiplas rodadas.

## Problemas encontrados e corrigidos

| Local                                        | Gravidade | Problema e correção                                                                                                           |
| -------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `src/data/unit04.json`, `u4-p3-C-1`          | Média     | A grafia americana `theater` era rejeitada; agora é aceita junto com `theatre`.                                               |
| `src/data/unit08.json`, `u8-p3-B-1`          | Média     | `painting` também satisfaz contexto, letra inicial e número de letras; incluída junto com `portrait`, com explicação.         |
| `src/data/unit09.json`, `u9-p3-B-2`          | Média     | `review` era rejeitada apesar de válida; incluída junto com `revise`, com explicação.                                         |
| `src/data/unit11.json`, `u11-p2-A-2`         | Média     | Enunciado genérico sobre digitar permitia pensar em tela sensível ao toque; agora especifica dispositivo separado com teclas. |
| `src/data/unit12.json`, `u12-p1-B-1`         | Média     | Alternativa sobre preço também podia responder ao que Tom disse da viagem; substituída por alternativa fora do contexto.      |
| `src/styles.css`, marca, variações e títulos | Média     | Conteúdo ultrapassava a tela a 320 pixels/200% de texto; permitidas quebras e redistribuição dos controles.                   |
| `src/styles.css`, `.skip-link`               | Baixa     | Link oculto por posição fixa aparecia sobre o cabeçalho com texto ampliado; ocultação passou a acompanhar a própria altura.   |

Nenhum defeito bloqueante conhecido permaneceu nos cenários verificados. As verificações não provam ausência absoluta de erros. Respostas abertas inéditas fora do gabarito ainda exigem conferência manual. Eventos de voz foram simulados para verificar controles e tratamento de falhas; não se afirma conferência auditiva em dispositivos reais.

## Validação no GitHub Actions — 2026-12-08

A primeira execução em Linux identificou rolagem horizontal de 2 pixels no título inicial em 320 pixels com texto ampliado a 200%. O problema foi reproduzido localmente com Arial e corrigido permitindo a quebra do título. O teste passou a usar essa fonte alternativa e continua exigindo largura máxima de 320 pixels. Os quatro testes direcionados de layout e teclado passaram após a correção.

O workflow testa o build de produção, gera e testa o HTML independente e só publica após testes, lint e formatação aprovados. O resultado de cada execução está disponível no [GitHub Actions](https://github.com/sdavivieira/english-b1-practice/actions/workflows/deploy.yml).
