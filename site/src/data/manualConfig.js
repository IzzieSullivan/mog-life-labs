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
    id: 'machines-free-weights',
    src: '/manual-preview/machines-free-weights.jpg',
    page: '19',
    title: 'Machines + free weights',
    alt: 'Manual page 19 comparing machines and free weights, with notes on barbell rows and chest-supported machine rows.',
  },
  {
    id: 'kitchen-scale',
    src: '/manual-preview/kitchen-scale.jpg',
    page: '37',
    title: 'How to use the scale',
    alt: 'Manual page 37 on using a kitchen scale, with one-plate, less-math guidance.',
  },
  {
    id: 'walking',
    src: '/manual-preview/walking.jpg',
    page: '68',
    title: 'Walk',
    alt: 'Manual page 68 on walking as useful daily activity, with illustrated examples of building steps into the day.',
  },
];
