import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { Link, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { tests } from './data';
import { gradeAnswer } from './engine';
import type { PracticeTest, Question, Section } from './types';

type IconName =
  | 'book'
  | 'sun'
  | 'moon'
  | 'chevron'
  | 'check'
  | 'close'
  | 'bulb'
  | 'sound'
  | 'refresh';
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    book: (
      <>
        <path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1Z" />
        <path d="M12 5v15" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
      </>
    ),
    moon: <path d="M20.4 14A8.7 8.7 0 0 1 10 3.6 8.7 8.7 0 1 0 20.4 14Z" />,
    chevron: <path d="m6 9 6 6 6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    bulb: (
      <>
        <path d="M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 2H9s0-1-1-2Z" />
      </>
    ),
    sound: (
      <>
        <path d="m11 4-6 5H2v6h3l6 5ZM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 7v5h-5M4 17v-5h5" />
        <path d="M5.2 7a8 8 0 0 1 13.5-1L20 9M4 15l1.3 3A8 8 0 0 0 18.8 17" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function useTheme() {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem('b1-theme') === 'dark';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try {
      localStorage.setItem('b1-theme', dark ? 'dark' : 'light');
    } catch {
      /* Preferences are optional. */
    }
  }, [dark]);
  return { dark, toggle: () => setDark((value) => !value) };
}

function Header() {
  const { dark, toggle } = useTheme();
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link
          className="brand"
          to="/"
          aria-label="English B1 Practice — início"
        >
          <span className="brand-icon">
            <Icon name="book" size={28} />
          </span>
          <span>
            English B1 <span className="brand-light">Practice</span>
          </span>
        </Link>
        <div className="header-actions">
          <span className="header-caption">Um exercício de cada vez.</span>
          <button
            className="icon-button theme-button"
            type="button"
            onClick={toggle}
            aria-label={dark ? 'Ativar tema claro' : 'Ativar tema escuro'}
            title={dark ? 'Ativar tema claro' : 'Ativar tema escuro'}
          >
            <Icon name={dark ? 'sun' : 'moon'} />
          </button>
        </div>
      </div>
    </header>
  );
}

function StudySummary({ section }: { section: Section }) {
  return (
    <details className="study-summary">
      <summary>
        <Icon name="bulb" />
        <span>Ver resumo do conteúdo</span>
        <Icon name="chevron" size={16} />
      </summary>
      <div className="study-content">
        <h3>{section.topic}</h3>
        <p>{section.summary}</p>
        <div className="rule-block">{section.formula}</div>
        <ul>
          {section.examples.map((example) => (
            <li key={example} lang="en">
              {example}
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}

function Home() {
  const location = useLocation();
  const initialSelection = location.state as {
    testId?: string;
    sectionId?: string;
    variation?: 'A' | 'B' | 'C';
  } | null;
  const [selectedId, setSelectedId] = useState(
    initialSelection?.testId || tests[0]?.id || '',
  );
  const selected = tests.find((test) => test.id === selectedId) || tests[0];
  const [expanded, setExpanded] = useState(initialSelection?.sectionId || '');
  const [variation, setVariation] = useState<'A' | 'B' | 'C'>(
    initialSelection?.variation || 'A',
  );
  const openId = expanded || selected?.sections[0]?.id;
  if (!selected)
    return (
      <main id="main-content" className="page narrow">
        <h1>Nenhum teste disponível</h1>
        <p>Adicione um banco de exercícios válido para começar.</p>
      </main>
    );
  return (
    <main id="main-content" className="page home-page">
      <div className="intro">
        <span className="eyebrow">REVISÃO PARA A PROVA</span>
        <h1>
          Vamos revisar<span className="accent">?</span>
        </h1>
        <p>
          Séries curtas de revisão para praticar no seu ritmo
          <br className="desktop-break" /> e entender o porquê de cada resposta.
        </p>
      </div>
      <section className="test-picker" aria-label="Escolher teste">
        <label htmlFor="test-select">O que você quer praticar?</label>
        <div className="select-wrap">
          <select
            id="test-select"
            value={selected.id}
            onChange={(event) => {
              setSelectedId(event.target.value);
              setExpanded('');
              setVariation('A');
            }}
          >
            {tests.map((test) => (
              <option key={test.id} value={test.id}>
                {test.title}
              </option>
            ))}
          </select>
          <Icon name="chevron" />
        </div>
        <p className="test-description">{selected.description}</p>
      </section>
      <div className="section-heading">
        <h2>Escolha uma parte</h2>
        <span>{selected.sections.length} partes disponíveis</span>
      </div>
      <div className="section-list">
        {selected.sections.map((section, index) => {
          const open = openId === section.id;
          const count = section.variations[variation]?.length || 0;
          return (
            <section
              className={`section-card ${open ? 'is-open' : ''}`}
              key={`${selected.id}-${section.id}`}
            >
              <h3 className="section-card-title">
                <button
                  className="section-toggle"
                  aria-expanded={open}
                  aria-controls={`section-${section.id}`}
                  onClick={() => {
                    setExpanded(open ? '__closed__' : section.id);
                    setVariation('A');
                  }}
                >
                  <span className="section-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="section-label">
                    <span>{section.title}</span>
                    <span className="section-topic">{section.topic}</span>
                  </span>
                  <Icon name="chevron" />
                </button>
              </h3>
              {open && (
                <div id={`section-${section.id}`} className="section-body">
                  <p className="variation-label">
                    Escolha uma variação{' '}
                    <span>Novas questões, mesmo conteúdo.</span>
                  </p>
                  <div
                    className="variation-options"
                    role="group"
                    aria-label={`Variações de ${section.title}`}
                  >
                    {(['A', 'B', 'C'] as const).map((item) => (
                      <button
                        key={item}
                        aria-pressed={variation === item}
                        className={`variation-button ${variation === item ? 'selected' : ''}`}
                        onClick={() => setVariation(item)}
                      >
                        Prática {item}
                        {variation === item && <Icon name="check" size={18} />}
                      </button>
                    ))}
                  </div>
                  <div className="start-row">
                    <span className="question-count">
                      {count} {count === 1 ? 'exercício' : 'exercícios'} ·
                      Correção explicada
                    </span>
                    {count > 0 ? (
                      <Link
                        className="button primary"
                        to={`/practice/${selected.id}/${section.id}/${variation}`}
                      >
                        Começar exercícios
                      </Link>
                    ) : (
                      <span>Variação em preparação.</span>
                    )}
                  </div>
                  <StudySummary section={section} />
                </div>
              )}
            </section>
          );
        })}
      </div>
      <div className="home-note">
        <Icon name="bulb" />
        <p>
          Errou? Faz parte. Ao terminar, você pode revisar os erros da sessão.
        </p>
      </div>
    </main>
  );
}

function AudioPrompt({ text }: { text: string }) {
  const available =
    typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [error, setError] = useState(false);
  useEffect(
    () => () => {
      if (available) window.speechSynthesis.cancel();
    },
    [available, text],
  );
  function speak() {
    setError(false);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-GB';
    utterance.rate = 0.86;
    utterance.onerror = (event) => {
      if (event.error !== 'interrupted' && event.error !== 'canceled') {
        setError(true);
      }
    };
    window.speechSynthesis.speak(utterance);
  }
  return (
    <div className="audio-box">
      <div className="audio-controls">
        <button
          className="button secondary compact"
          type="button"
          onClick={speak}
          disabled={!available}
        >
          <Icon name="sound" />
          Ouvir texto
        </button>
        <span>Voz sintética do navegador</span>
      </div>
      {(!available || error) && (
        <p role="status">
          A voz não está disponível neste navegador. Use a transcrição abaixo.
        </p>
      )}
      <details>
        <summary>Ver transcrição</summary>
        <p lang="en">{text}</p>
      </details>
    </div>
  );
}

type Attempt = { question: Question; correct: boolean; input: string };

function PracticeSession({
  test,
  section,
  variation,
}: {
  test: PracticeTest;
  section: Section;
  variation: 'A' | 'B' | 'C';
}) {
  const original = section.variations[variation];
  const [questions, setQuestions] = useState(original);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [complete, setComplete] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [round, setRound] = useState(0);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const question = questions[index];
  const mistakes = attempts
    .filter((attempt) => !attempt.correct)
    .map((attempt) => attempt.question);
  useEffect(() => {
    titleRef.current?.focus();
  }, [index, complete, reviewing, round]);
  useEffect(() => {
    if (checked) feedbackRef.current?.focus();
  }, [checked]);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!input.trim() || checked) return;
    const result =
      question.type === 'self' ? false : gradeAnswer(question, input);
    setCorrect(result);
    setChecked(true);
    if (question.type !== 'self')
      setAttempts((previous) => [
        ...previous,
        { question, correct: result, input },
      ]);
  }
  function next(selfResult?: boolean) {
    if (question.type === 'self') {
      if (selfResult === undefined) return;
      setAttempts((previous) => [
        ...previous,
        { question, correct: selfResult, input },
      ]);
    }
    if (index + 1 >= questions.length) setComplete(true);
    else {
      setIndex((value) => value + 1);
      setChecked(false);
      setInput('');
    }
  }
  function restart(items: Question[], review: boolean) {
    setQuestions(items);
    setIndex(0);
    setInput('');
    setChecked(false);
    setCorrect(false);
    setAttempts([]);
    setComplete(false);
    setReviewing(review);
    setRound((value) => value + 1);
  }
  const nextVariation = variation === 'A' ? 'B' : variation === 'B' ? 'C' : 'A';
  const hasSelf = attempts.some((attempt) => attempt.question.type === 'self');
  return (
    <main id="main-content" className="page practice-page">
      <Link
        className="back-link"
        to="/"
        state={{ testId: test.id, sectionId: section.id, variation }}
      >
        Voltar às partes
      </Link>
      <div className="practice-heading">
        <div>
          <p className="eyebrow">
            {reviewing ? 'REVISÃO DOS ERROS' : test.title}
          </p>
          <h1>
            {section.title}
            <span className="heading-separator">/</span>
            <span className="heading-variation">Prática {variation}</span>
          </h1>
        </div>
        <span className="topic-chip">{section.topic}</span>
      </div>
      {complete ? (
        <section className="completion-card">
          <span className="completion-icon">
            <Icon name="check" size={32} />
          </span>
          <p className="eyebrow">SESSÃO FINALIZADA</p>
          <h2 tabIndex={-1} ref={titleRef}>
            {mistakes.length
              ? 'Mais um passo no seu inglês.'
              : 'Prática concluída!'}
          </h2>
          <p>
            Você concluiu {questions.length}{' '}
            {questions.length === 1 ? 'exercício' : 'exercícios'}.
            {mistakes.length
              ? ` Há ${mistakes.length} ${mistakes.length === 1 ? 'questão para revisar' : 'questões para revisar'}.`
              : ' Experimente outra variação para continuar praticando.'}
          </p>
          {hasSelf && (
            <p className="small-muted">
              As atividades abertas usam a sua autoavaliação.
            </p>
          )}
          <div className="completion-actions">
            {mistakes.length > 0 && (
              <button
                className="button primary"
                onClick={() => restart(mistakes, true)}
              >
                <Icon name="refresh" />
                Revisar erros da sessão
              </button>
            )}
            <Link
              className={`button ${mistakes.length ? 'secondary' : 'primary'}`}
              to={`/practice/${test.id}/${section.id}/${nextVariation}`}
            >
              Experimentar prática {nextVariation}
            </Link>
            <button
              className="text-button"
              onClick={() => restart(original, false)}
            >
              Refazer esta prática
            </button>
          </div>
          <Link
            className="back-link"
            to="/"
            state={{ testId: test.id, sectionId: section.id, variation }}
          >
            Escolher outra parte
          </Link>
        </section>
      ) : question ? (
        <>
          <div className="progress-row">
            <span>
              Questão <strong>{index + 1}</strong> de {questions.length}
            </span>
            <progress
              value={index + 1}
              max={questions.length}
              aria-label="Progresso da sessão"
            />
          </div>
          <section className="exercise-card">
            <form onSubmit={submit}>
              <span className="question-type">
                {question.type === 'choice'
                  ? 'ESCOLHA A RESPOSTA'
                  : question.type === 'self'
                    ? 'PRATIQUE E AUTOAVALIE'
                    : 'COMPLETE SUA RESPOSTA'}
              </span>
              {question.passage && (
                <div className="reading-passage" lang="en">
                  {question.passage}
                </div>
              )}
              {question.audioText && (
                <AudioPrompt key={question.id} text={question.audioText} />
              )}
              <h2
                className="question-prompt"
                tabIndex={-1}
                ref={titleRef}
                lang="en"
              >
                {question.prompt}
              </h2>
              {question.type === 'choice' ? (
                <fieldset className="answer-options" disabled={checked}>
                  <legend className="sr-only">Sua resposta</legend>
                  {question.options?.map((option, optionIndex) => {
                    const selected = input === option;
                    const isAnswer = checked && gradeAnswer(question, option);
                    const isWrong = checked && selected && !correct;
                    return (
                      <label
                        key={`${question.id}-${optionIndex}`}
                        className={`answer-option ${selected ? 'selected' : ''} ${isAnswer ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''}`}
                      >
                        <input
                          type="radio"
                          name="answer"
                          value={option}
                          checked={selected}
                          onChange={() => setInput(option)}
                        />
                        <span className="option-text" lang="en">
                          {option}
                        </span>
                        {isAnswer && (
                          <span className="answer-status">
                            <Icon name="check" size={16} />
                            Resposta correta
                          </span>
                        )}
                        {isWrong && (
                          <span className="answer-status">
                            <Icon name="close" size={16} />
                            Sua resposta
                          </span>
                        )}
                      </label>
                    );
                  })}
                </fieldset>
              ) : (
                <div className="text-answer">
                  <label htmlFor="answer-input">
                    {question.type === 'self'
                      ? 'Escreva sua resposta'
                      : 'Sua resposta'}
                  </label>
                  {question.type === 'self' ? (
                    <textarea
                      id="answer-input"
                      lang="en"
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      readOnly={checked}
                      rows={5}
                      placeholder="Write your answer here…"
                    />
                  ) : (
                    <input
                      id="answer-input"
                      lang="en"
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      readOnly={checked}
                      autoComplete="off"
                      placeholder="Type your answer…"
                    />
                  )}
                  {(question.maxWords || question.requiredWord) && (
                    <p className="answer-hint">
                      {question.maxWords
                        ? `Máximo de ${question.maxWords} palavras. `
                        : ''}
                      {question.requiredWord
                        ? `Use a palavra: ${question.requiredWord}.`
                        : ''}
                    </p>
                  )}
                </div>
              )}
              {!checked && (
                <div className="check-row">
                  <p>A explicação aparece depois da sua resposta.</p>
                  <button
                    type="submit"
                    className="button primary"
                    disabled={!input.trim()}
                  >
                    {question.type === 'self'
                      ? 'Ver exemplo e critérios'
                      : 'Conferir resposta'}
                  </button>
                </div>
              )}
            </form>
            {checked && (
              <div
                ref={feedbackRef}
                tabIndex={-1}
                className={`feedback ${question.type === 'self' ? 'self-feedback' : correct ? 'correct-feedback' : 'wrong-feedback'}`}
                aria-live="polite"
              >
                <div className="feedback-title">
                  <Icon
                    name={
                      question.type === 'self'
                        ? 'bulb'
                        : correct
                          ? 'check'
                          : 'bulb'
                    }
                    size={24}
                  />
                  <h3>
                    {question.type === 'self'
                      ? 'Compare e avalie sua resposta'
                      : correct
                        ? 'Isso mesmo!'
                        : 'Vamos entender a resposta'}
                  </h3>
                </div>
                {question.type !== 'choice' && question.type !== 'self' && (
                  <div className="answer-comparison">
                    <p>
                      <span>Sua resposta</span>
                      <strong lang="en">{input}</strong>
                    </p>
                    <p>
                      <span>Resposta esperada</span>
                      <strong lang="en">{question.answers.join(' / ')}</strong>
                    </p>
                  </div>
                )}
                <p>{question.explanation}</p>
                <div className="rule-block">{question.rule}</div>
                <p className="example">
                  <strong>
                    {question.type === 'self'
                      ? 'Exemplo de resposta'
                      : 'Exemplo'}
                  </strong>
                  <span lang="en">{question.example}</span>
                </p>
                {question.type === 'self' && (
                  <>
                    <p className="small-muted">
                      Não há correção automática nesta atividade. Compare sua
                      resposta com estes critérios:
                    </p>
                    <ul className="rubric-list">
                      {question.rubric?.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}
                <StudySummary section={section} />
                {question.type === 'text' && !correct && (
                  <p className="small-muted">
                    Respostas diferentes das cadastradas precisam de revisão
                    manual. Compare o significado e a regra antes de concluir.
                  </p>
                )}
                <div className="feedback-actions">
                  {question.type === 'self' ? (
                    <>
                      <button
                        className="button secondary"
                        onClick={() => next(false)}
                      >
                        Preciso revisar
                      </button>
                      <button
                        className="button primary"
                        onClick={() => next(true)}
                      >
                        Consegui responder
                      </button>
                    </>
                  ) : (
                    <button className="button primary" onClick={() => next()}>
                      {index + 1 === questions.length
                        ? 'Concluir prática'
                        : 'Próxima questão'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
          <p className="session-note">
            Esta sessão é temporária. Recarregar a página inicia a prática
            novamente.
          </p>
        </>
      ) : (
        <section className="completion-card">
          <h2>Esta variação ainda não tem exercícios.</h2>
          <Link className="button primary" to="/">
            Escolher outra parte
          </Link>
        </section>
      )}
    </main>
  );
}

function PracticeRoute() {
  const { testId, sectionId, variation } = useParams();
  const test = tests.find((item) => item.id === testId);
  const section = test?.sections.find((item) => item.id === sectionId);
  if (!test || !section || !['A', 'B', 'C'].includes(variation || ''))
    return <NotFound />;
  return (
    <PracticeSession
      key={`${testId}-${sectionId}-${variation}`}
      test={test}
      section={section}
      variation={variation as 'A' | 'B' | 'C'}
    />
  );
}

function NotFound() {
  return (
    <main id="main-content" className="page narrow">
      <h1>Não encontramos esta prática.</h1>
      <p>Escolha um teste disponível para começar.</p>
      <Link className="button primary" to="/">
        Voltar ao início
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <>
      <a
        href="#main-content"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById('main-content');
          if (main) {
            main.tabIndex = -1;
            main.focus();
            main.scrollIntoView();
          }
        }}
      >
        Pular para o conteúdo
      </a>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/practice/:testId/:sectionId/:variation"
          element={<PracticeRoute />}
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <footer className="site-footer">
        <span>English B1 Practice</span>
        <span>Exercícios autorais · Estudo independente</span>
      </footer>
    </>
  );
}
