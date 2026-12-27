function OptionalCopy({ label, value }) {
  if (!value) return null;

  return (
    <div className="results-case__detail">
      {label ? <span>{label}</span> : null}
      <p>{value}</p>
    </div>
  );
}

export default function PortfolioEntry({ entry }) {
  const title = entry.name || entry.anonymousId || 'Client transformation';
  const stages = Array.isArray(entry.stages) ? entry.stages : [];

  return (
    <article className={`results-case${entry.featured ? ' results-case--featured' : ''}`}>
      <header className="results-case__header">
        <h2>{title}</h2>
        {entry.label || entry.elapsedTime ? (
          <p className="results-case__meta">
            {entry.label ? <span>{entry.label}</span> : null}
            {entry.label && entry.elapsedTime ? ' · ' : null}
            {entry.elapsedTime ? <strong>{entry.elapsedTime}</strong> : null}
          </p>
        ) : null}
      </header>

      <div
        className={`results-case__photos${stages.length > 2 ? ' results-case__photos--three' : entry.photoLayout === 'landscape' ? ' results-case__photos--landscape' : ''}`}
      >
        {stages.map((stage) => (
          <figure key={`${entry.id}-${stage.label}-${stage.src}`}>
            <img src={stage.src} alt={stage.alt || `${title} ${stage.label}`} loading="lazy" />
            {stage.label ? <figcaption>{stage.label}</figcaption> : null}
          </figure>
        ))}
      </div>

      <OptionalCopy label="Background" value={entry.background} />
      <OptionalCopy label="Goal" value={entry.goal} />
      <OptionalCopy label="" value={entry.progress} />
      <OptionalCopy label="" value={entry.story} />
      <OptionalCopy label="Next objective" value={entry.nextObjective} />
    </article>
  );
}
