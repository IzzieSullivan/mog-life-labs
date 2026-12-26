export default function ManualPreviewGrid({ items, showCaptions = true }) {
  return (
    <div className="preview-grid">
      {items.map((item) => (
        <figure className="preview-tile" key={item.id}>
          <div className="page-frame">
            <a
              href={item.href || item.src}
              {...(item.href
                ? {}
                : { target: '_blank', rel: 'noopener noreferrer' })}
            >
              <img
                src={item.src}
                alt={item.alt}
                width="749"
                height="983"
                loading="lazy"
              />
            </a>
          </div>
          <figcaption>
            <div className="preview-tile__meta">
              <h3>{item.title}</h3>
              <span>P. {item.page}</span>
            </div>
            {showCaptions && item.caption && item.caption !== `${item.page} — ${item.title}` ? (
              <p className="preview-tile__desc">{item.caption}</p>
            ) : null}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
