const PROVIDERS = ['preview', 'gumroad', 'payhip', 'direct'];

function readEnv(name) {
  const value = import.meta.env[name];
  return typeof value === 'string' ? value.trim() : '';
}

export function getManualConfig() {
  const requested = (readEnv('VITE_MANUAL_PROVIDER') || 'preview').toLowerCase();
  const checkoutUrl = readEnv('VITE_MANUAL_CHECKOUT_URL');
  const downloadUrl = readEnv('VITE_MANUAL_DOWNLOAD_URL');
  const priceLabel = readEnv('VITE_MANUAL_PRICE_LABEL');
  const isPaid = readEnv('VITE_MANUAL_PAID') === 'true';

  let mode = PROVIDERS.includes(requested) ? requested : 'preview';
  let fallbackReason = '';

  if ((mode === 'gumroad' || mode === 'payhip') && !checkoutUrl) {
    fallbackReason = `${mode} checkout URL is not configured`;
    mode = 'preview';
  }

  if (mode === 'direct' && !downloadUrl) {
    fallbackReason = 'Direct download URL is not configured';
    mode = 'preview';
  }

  return {
    requestedProvider: PROVIDERS.includes(requested) ? requested : 'preview',
    mode,
    checkoutUrl,
    downloadUrl,
    priceLabel,
    isPaid,
    isFree: !isPaid,
    fallbackReason,
    providerLabel:
      mode === 'gumroad' ? 'Gumroad' : mode === 'payhip' ? 'Payhip' : '',
  };
}

export const MANUAL_PREVIEWS = [
  {
    id: 'progressive-overload',
    src: '/manual-preview/progressive-overload.jpg',
    page: '22',
    title: 'Train with intent.',
    alt: 'Manual page 22 on progressive overload, showing a 12-10-8-6 rep scheme and a note that reps have been prettier.',
    caption: 'Exercise selection, intensity and progression.',
  },
  {
    id: 'kitchen-scale',
    src: '/manual-preview/kitchen-scale.jpg',
    page: '37',
    title: 'Make food easier.',
    alt: 'Manual page 37 on how to use the scale, comparing one plate with less math versus weighing, logging and pressing tare.',
    caption: 'Practical nutrition, go-to meals and everyday systems.',
  },
  {
    id: 'go-to-meals',
    src: '/manual-preview/go-to-meals.jpg',
    page: '45',
    title: 'Make it fit your life.',
    alt: 'Manual page 45 with go-to meals, including smash burgers and fries and saucy meatballs over rice.',
    caption: 'Activity, sleep, recovery and the details that add up.',
  },
];

export const MANUAL_LANDING_PREVIEWS = [
  {
    id: 'progressive-overload',
    src: '/manual-preview/progressive-overload.jpg',
    page: '22',
    title: 'Progressive Overload',
    alt: 'Manual page 22 on progressive overload.',
    caption: '22 — Progressive Overload',
  },
  {
    id: 'different-types-of-carbs',
    src: '/manual-preview/different-types-of-carbs.jpg',
    page: '44',
    title: 'Different Types of Carbs',
    alt: 'Manual page 44 on different types of carbs.',
    caption: '44 — Different Types of Carbs',
  },
  {
    id: 'side-sleeping-shoulders',
    src: '/manual-preview/side-sleeping-shoulders.jpg',
    page: '61',
    title: 'Side Sleeping & Your Shoulders',
    alt: 'Manual page 61 on side sleeping and shoulders.',
    caption: '61 — Side Sleeping & Your Shoulders',
  },
];
