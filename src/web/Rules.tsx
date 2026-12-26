import prd from '../../docs/PRD.md?raw';

/** Read straight from the PRD so the page and the spec cannot drift apart. */
const rules = prd.split('\n')
  .filter((line) => /^\| P\d+ \|/.test(line))
  .map((line) => line.split('|').slice(1, 3).map((c) => c.trim()));

export function Rules() {
  return (
    <>
      <section className="intro">
        <h1>How it decides</h1>
        <p>Rules run in order and the first one that blocks wins. Silence is a normal result.</p>
      </section>
      <ol className="policy">
        {rules.map(([id, text]) => (
          <li key={id}><span className="rule">{id}</span><p>{text}</p></li>
        ))}
      </ol>
      <section className="signals">
        <div>
          <h2>Signals it uses</h2>
          <ul>
            <li>When the app was opened and which exercise was used</li>
            <li>Topic tags from chats, only with consent, and only sleep, work and study are ever named</li>
            <li>The risk flag, only to stop nudges</li>
            <li>Reactions to earlier nudges</li>
            <li>Settings the person chose</li>
          </ul>
        </div>
        <div>
          <h2>Signals it leaves alone</h2>
          <ul>
            <li>Message text</li>
            <li>Mood scores or inferred emotion</li>
            <li>Location, contacts, sensors or other apps</li>
            <li>Demographics</li>
            <li>Anything from an employer or insurer</li>
          </ul>
        </div>
      </section>
    </>
  );
}
