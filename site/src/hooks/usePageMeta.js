import { useEffect } from 'react';

function setMeta(selector, attr, value) {
  const node = document.querySelector(selector);
  if (node) node.setAttribute(attr, value);
}

export default function usePageMeta({
  title,
  description,
  canonical,
  robots,
  image = 'https://www.moglifelabs.com/og-manual.jpg',
}) {
  useEffect(() => {
    const previousTitle = document.title;
    const canonicalNode = document.querySelector('link[rel="canonical"]');
    const previousCanonical = canonicalNode?.getAttribute('href');
    const descriptionNode = document.querySelector('meta[name="description"]');
    const previousDescription = descriptionNode?.getAttribute('content');
    const robotsNode = document.querySelector('meta[name="robots"]');
    const previousRobots = robotsNode?.getAttribute('content');

    document.title = title;
    if (canonical && canonicalNode) canonicalNode.setAttribute('href', canonical);
    if (description && descriptionNode) {
      descriptionNode.setAttribute('content', description);
    }
    if (robots) {
      if (robotsNode) robotsNode.setAttribute('content', robots);
      else {
        const meta = document.createElement('meta');
        meta.setAttribute('name', 'robots');
        meta.setAttribute('content', robots);
        document.head.appendChild(meta);
      }
    }

    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description || '');
    setMeta('meta[property="og:url"]', 'content', canonical || '');
    setMeta('meta[property="og:image"]', 'content', image);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description || '');

    return () => {
      document.title = previousTitle;
      if (previousCanonical && canonicalNode) {
        canonicalNode.setAttribute('href', previousCanonical);
      }
      if (previousDescription && descriptionNode) {
        descriptionNode.setAttribute('content', previousDescription);
      }
      if (robotsNode && previousRobots) {
        robotsNode.setAttribute('content', previousRobots);
      } else if (robotsNode && !previousRobots) {
        robotsNode.remove();
      }
    };
  }, [title, description, canonical, robots, image]);
}
