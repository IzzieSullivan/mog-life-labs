import { useState } from 'react';
import usePageMeta from '../hooks/usePageMeta';
import {
  AMAZON_CATEGORIES,
  AMAZON_PRODUCT_COUNT,
  FEATURED_AMAZON_PRODUCTS,
} from '../data/amazonProducts';
import { STACK_PARTNERS } from '../data/stackPartners';

function PromoCode({ code }) {
  const [copyStatus, setCopyStatus] = useState('idle');

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 1800);
    } catch {
      setCopyStatus('unavailable');
    }
  };

  return (
    <div className="stack-card__coupon">
      <div>
        <span>10% off code</span>
        <strong>{code}</strong>
      </div>
      <button type="button" onClick={copyCode} aria-label={`Copy code ${code}`}>
        {copyStatus === 'copied' ? 'Copied!' : 'Copy code'}
      </button>
      {copyStatus === 'unavailable' && (
        <small role="status">Select and copy {code} manually.</small>
      )}
    </div>
  );
}

function AmazonLink({ product, className = '' }) {
  return (
    <a
      className={`amazon-product-link ${className}`.trim()}
      href={product.href}
      target="_blank"
      rel="noopener noreferrer sponsored"
      aria-label={`${product.name} on Amazon (paid link)`}
    >
      <span>View on Amazon</span>
      <span className="paid-link-label" aria-hidden="true">Paid link</span>
    </a>
  );
}

export default function Stack() {
  usePageMeta({
    title: 'The Stack | Mog Life Labs',
    description:
      'The stuff I actually use, recommend, or think is worth knowing about.',
    canonical: 'https://www.moglifelabs.com/the-stack',
  });

  return (
    <>
      <section className="band--dark stack-hero">
        <div className="shell">
          <h1 className="stack-hero__title">The Stack.</h1>
          <p className="stack-hero__body">
            The stuff I actually use, recommend, or think is worth knowing about.
            Everything from gym equipment and supplements to getting your hair to
            cooperate.
          </p>
          <p className="stack-disclosure__lead">
            I earn a commission on purchases made through some of these links and
            codes.
          </p>
        </div>
      </section>

      <section className="band--white amazon-featured" aria-labelledby="amazon-featured-title">
        <div className="shell">
          <h2 id="amazon-featured-title">Brian’s shortlist.</h2>
          <p className="amazon-disclosure-inline">
            As an Amazon Associate I earn from qualifying purchases.
          </p>
          <div className="amazon-featured__grid">
            {FEATURED_AMAZON_PRODUCTS.map((product) => (
              <article className="amazon-featured-card" key={product.id}>
                <p className="amazon-featured-card__meta">{product.category}</p>
                <h3>{product.shortlistName || product.name}</h3>
                {product.note ? <p>{product.note}</p> : null}
                <AmazonLink product={product} />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band--paper stack-grid" aria-label="Discount codes and referrals">
        <div className="shell">
          <h2>Discount codes and referrals</h2>
          <div className="stack-grid__inner">
            {STACK_PARTNERS.map((item) => (
              <article
                className={`stack-card${item.featured ? ' stack-card--featured' : ''}`}
                key={item.id}
              >
                <h2 className="stack-card__name">{item.name}</h2>
                {item.title ? <p className="stack-card__title">{item.title}</p> : null}
                <p className="stack-card__body">{item.body}</p>
                {item.code && item.codeStatus === 'available' ? <PromoCode code={item.code} /> : null}
                {item.note ? <p className="stack-card__note">{item.note}</p> : null}
                <div className="stack-card__action">
                  <a
                    className="btn stack-card__button"
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                  >
                    {item.action}
                  </a>
                  {item.paidLink ? <small className="paid-link-label">Paid link</small> :
                    item.referral ? <small className="paid-link-label">Referral link</small> : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band--white amazon" aria-labelledby="amazon-title">
        <div className="shell">
          <div className="amazon__header">
            <h2 id="amazon-title">The full collection</h2>
            <p className="amazon__lead">
              {AMAZON_PRODUCT_COUNT} picks across training, food, grooming, and
              everyday tools.
            </p>
            <p className="amazon-disclosure-inline">Amazon links in the collection are paid links.</p>
          </div>

          <div className="amazon-catalog">
            {AMAZON_CATEGORIES.map((category) => (
              <details className="amazon-category" id={category.id} key={category.id}>
                <summary className="amazon-category__summary">
                  <div>
                    <h4>{category.title}</h4>
                    <p>{category.intro}</p>
                  </div>
                  <div className="amazon-category__count">
                    <strong>{category.products.length}</strong>{' '}
                    <span>{category.products.length === 1 ? 'pick' : 'picks'}</span>
                  </div>
                  <span className="amazon-category__toggle" aria-hidden="true" />
                </summary>

                <div className="amazon-category__products">
                  {category.products.map((product) => (
                    <article className="amazon-product" key={product.id}>
                      <h5>{product.name}</h5>
                      {product.note ? <p>{product.note}</p> : null}
                      <div className="amazon-product__action">
                        <AmazonLink product={product} />
                      </div>
                    </article>
                  ))}
                </div>
                {category.id === 'supplements' && (
                  <p className="amazon-category__health-note">
                    Brian’s personal picks are not medical advice or a universal
                    protocol. Supplements can interact with medications and health
                    conditions. Check ingredients, dosing, and suitability with a
                    qualified healthcare professional.
                  </p>
                )}
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
