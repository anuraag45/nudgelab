import { useEffect, useState } from 'react';
import { Simulator } from './Simulator.tsx';
import { Evaluation } from './Evaluation.tsx';
import { Rules } from './Rules.tsx';

const PAGES = [['', 'Simulator'], ['evaluation', 'Evaluation'], ['rules', 'How it decides']] as const;
const THEMES = ['auto', 'day', 'night'] as const;
const THEME_LABEL = { auto: 'Follow the clock', day: 'Day', night: 'Night' };

const page = () => location.hash.replace(/^#\/?/, '');

export function App() {
  const [route, setRoute] = useState(page);
  const [theme, setTheme] = useState<(typeof THEMES)[number]>('auto');
  const [hour, setHour] = useState(9);

  useEffect(() => {
    const onHash = () => { setRoute(page()); window.scrollTo(0, 0); };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme === 'auto' ? (hour < 7 || hour >= 20 ? 'night' : 'day') : theme;
  }, [theme, hour]);

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <header className="top">
        <a className="mark" href="#/">
          <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="15" r="8" /><path d="M4 23h24" /></svg>
          NudgeLab
        </a>
        <nav aria-label="Main">
          {PAGES.map(([id, label]) => (
            <a key={id} href={`#/${id}`} aria-current={route === id ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
        <button type="button" className="theme" onClick={() => setTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]!)}>
          Theme: {THEME_LABEL[theme]}
        </button>
      </header>
      <main id="main" tabIndex={-1}>
        {route === 'evaluation' ? <Evaluation /> : route === 'rules' ? <Rules /> : <Simulator onHour={setHour} />}
      </main>
      <footer>
        Independent product research by Anuraag Sharma, built with AI assistance. Not affiliated with or endorsed by Wysa. All people and conversations are
        synthetic. Not a medical device and not clinically validated.
      </footer>
    </>
  );
}
