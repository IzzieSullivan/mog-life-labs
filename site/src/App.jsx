import { useEffect } from 'react';
import './App.css';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import Home from './components/Home';
import Manual from './components/Manual';
import ManualThanks from './components/ManualThanks';
import Stack from './components/Stack';
import StartHere from './components/StartHere';
import Coaching from './components/Coaching';
import About from './components/About';
import TransformationsPage from './components/TransformationsPage';
import Privacy from './components/Privacy';
import NotFound from './components/NotFound';
import usePageMeta from './hooks/usePageMeta';
import { trackPageView } from './utils/analytics';

function getTrafficSource() {
  const params = new URLSearchParams(window.location.search);
  const rawSource = (
    params.get('source') ||
    params.get('utm_source') ||
    'direct'
  ).trim().toLowerCase();
  const aliases = {
    twitter: 'x',
    'twitter.com': 'x',
    'x.com': 'x',
    instagram: 'instagram',
    ig: 'instagram',
    substack: 'substack',
  };
  const safeSource = rawSource.replace(/[^a-z0-9_-]/g, '').slice(0, 40);

  return aliases[rawSource] || safeSource || 'direct';
}

function HomeRoute({ source }) {
  usePageMeta({
    title: 'Mog Life Labs — Physique Coaching',
    description:
      'Build a great physique without building your life around it. Individualized training, nutrition and coaching from Brian Sullivan.',
    canonical: 'https://www.moglifelabs.com/',
  });

  return <Home source={source === 'direct' ? 'website' : source} />;
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const source = getTrafficSource();

  useEffect(() => {
    trackPageView();
  }, [path]);

  if (path === '/start') {
    return (
      <div className="page page--start">
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <main id="main-content">
          <StartHere source={source} />
        </main>
      </div>
    );
  }

  let content = <NotFound />;
  if (path === '/') content = <HomeRoute source={source} />;
  else if (path === '/manual') content = <Manual />;
  else if (path === '/manual/thanks') content = <ManualThanks />;
  else if (path === '/the-stack') content = <Stack />;
  else if (path === '/transformations') {
    content = <TransformationsPage />;
  } else if (path === '/coaching') {
    content = (
      <Coaching source={source === 'direct' ? 'coaching-page' : source} />
    );
  } else if (path === '/about') content = <About />;
  else if (path === '/privacy') content = <Privacy />;

  return (
    <div className="page">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content">{content}</main>
      <SiteFooter />
    </div>
  );
}
