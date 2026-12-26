export default function ManualPreviewGrid({ items, showCaptions = true }) {
  return (
    <div className="preview-grid">
      {items.map((item) => (
        <figure className="preview-tile" key={item.id}>
          <a href={item.src} target="_blank" rel="noopener noreferrer">
            <img
              src={item.src}
              alt={item.alt}
              width="749"
              height="983"
              loading="lazy"
            />
          </a>
          <figcaption>
            <div className="preview-tile__meta">
              <h3>{item.title}</h3>
              <span>P. {item.page}</span>
            </div>
            {showCaptions && item.caption ? <p>{item.caption}</p> : null}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
