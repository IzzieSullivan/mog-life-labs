import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, vi } from 'vitest';
import App from './App';
import {
  AMAZON_CATEGORIES,
  AMAZON_PRODUCT_COUNT,
  FEATURED_AMAZON_PRODUCTS,
} from './data/amazonProducts';
import coachingCopy from './data/coachingCopy.json';
import { getManualConfig } from './data/manualConfig';

describe('MOG LIFE LABS app', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.history.pushState({}, '', '/');
  });

  it('renders the launch homepage with manual and coaching paths', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /build a great physique/i
    );
    expect(
      screen.getAllByRole('link', { name: /get the free manual/i })[0]
    ).toHaveAttribute('href', '/manual');
    expect(
      screen.getAllByRole('link', { name: /explore coaching/i })[0]
    ).toHaveAttribute('href', '/coaching');
    expect(
      screen.getByRole('heading', { name: /the stuff your plan doesn't tell you/i })
    ).toBeInTheDocument();
    expect(screen.getByAltText(/cover of the mog life manual/i)).toHaveAttribute(
      'src',
      '/manual-preview/manual-cover.jpg'
    );
    expect(screen.getByAltText(/brian sullivan before, age 40/i)).toHaveAttribute(
      'src',
      '/photos/brian-before.jpg'
    );
    expect(screen.getByAltText(/brian sullivan after, age 41/i)).toHaveAttribute(
      'src',
      '/photos/brian-after.jpg'
    );
    expect(
      screen.getByRole('heading', { name: /apply for coaching/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeRequired();
    expect(screen.getByRole('link', { name: /instagram/i })).toHaveAttribute(
      'href',
      'https://www.instagram.com/moglifelabs/'
    );
    expect(screen.getByRole('link', { name: /x.*moglifelabs/i })).toHaveAttribute(
      'href',
      'https://x.com/MogLifeLabs'
    );
    expect(
      screen.getByText(/we do not sell your personal information/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/coaching content is for educational purposes only/i)
    ).toBeInTheDocument();
  });

  it('opens and closes the mobile menu from the nav toggle', async () => {
    const user = userEvent.setup();
    render(<App />);

    const toggle = screen.getByRole('button', { name: /open menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);

    expect(
      screen.getByRole('button', { name: /close menu/i })
    ).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => {
      expect(
        screen.getByRole('navigation', { name: /primary navigation/i }).querySelector('a')
      ).toHaveFocus();
    });

    await user.keyboard('{Escape}');

    const closedToggle = screen.getByRole('button', { name: /open menu/i });
    expect(closedToggle).toHaveAttribute('aria-expanded', 'false');
    expect(closedToggle).toHaveFocus();
  });

  it('links to The Stack and Manual from the primary navigation', () => {
    render(<App />);

    const primaryNav = screen.getByRole('navigation', {
      name: /primary navigation/i,
    });
    expect(primaryNav.querySelector('a[href="/the-stack"]')).toHaveTextContent(
      /the stack/i
    );
    expect(primaryNav.querySelector('a[href="/manual"]')).toHaveTextContent(
      /the manual/i
    );
  });

  it('renders the manual landing page and requests a download link', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          ok: true,
          downloadUrl: 'https://example.test/manual.pdf',
          emailQueued: true,
          emailStatus: 'accepted',
        }),
      })
    );
    window.history.pushState({}, '', '/manual');
    render(<App />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /what your training and nutrition plan doesn't tell you/i,
      })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/122 pages/i).length).toBeGreaterThan(0);
    expect(
      screen.getByRole('heading', { name: /not another five-page ebook/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Training')).toBeInTheDocument();
    expect(screen.getByText('Advanced tools & health context')).toBeInTheDocument();
    expect(screen.queryByLabelText(/first name/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/your email address/i)).toBeRequired();
    expect(
      screen.getByLabelText(/future mog life tips and updates by email/i)
    ).not.toBeChecked();
    expect(
      screen.getByText(/we'll send you the manual and show you a download link/i)
    ).toBeInTheDocument();
    expect(getManualConfig().mode).toBe('preview');

    await user.type(screen.getByLabelText(/your email address/i), 'preview@example.com');
    await user.click(screen.getByRole('button', { name: /send me the manual/i }));

    expect(
      await screen.findByRole('link', { name: /download the manual \(pdf, ~22 mb\)/i })
    ).toHaveAttribute('href', 'https://example.test/manual.pdf');
    expect(
      screen.getByText(/we sent a copy to your inbox \(active for 24 hours\)/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/share this with a guy who would use it/i)).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(
      '/api/manual-download',
      expect.objectContaining({ method: 'POST' })
    );
    expect(
      screen
        .getByRole('navigation', { name: /primary navigation/i })
        .querySelector('a[href="/manual"]')
    ).toHaveAttribute('aria-current', 'page');
  });

  it('renders the privacy policy page', () => {
    window.history.pushState({}, '', '/privacy');
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /privacy policy/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Legal & Data')).toBeInTheDocument();
    expect(screen.getByText(/what you give us, and what it's for/i)).toBeInTheDocument();
    expect(screen.getByText(/who helps run the site/i)).toBeInTheDocument();
    expect(screen.getAllByText(/business privacy email — confirm before launch/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/privacy draft/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to the manual/i })).toHaveAttribute(
      'href',
      '/manual'
    );
  });

  it('renders the standalone about page', () => {
    window.history.pushState({}, '', '/about');
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /i didn't need a new life/i })
    ).toBeInTheDocument();
    expect(screen.getByAltText(/brian and izzie sullivan/i)).toHaveAttribute(
      'src',
      '/images/brian-izzie-about.jpg'
    );
    expect(
      screen
        .getByRole('navigation', { name: /primary navigation/i })
        .querySelector('a[href="/about"]')
    ).toHaveAttribute('aria-current', 'page');
  });

  it('renders the transformations page with case studies and coaching CTAs', () => {
    window.history.pushState({}, '', '/transformations');
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /proof takes work/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Patrick' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Brian' })
    ).toBeInTheDocument();
    expect(screen.getByText('7 months')).toBeInTheDocument();
    expect(screen.getAllByText('3 months')).toHaveLength(2);
    expect(screen.getByText('2 months')).toBeInTheDocument();
    expect(screen.getByText('~16 months (ages 40–41)')).toBeInTheDocument();
    expect(screen.getAllByText('WHAT THE PHOTOS SHOW')).toHaveLength(1);
    expect(screen.queryByText(/withheld/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/ron|chris|thomas/i)).not.toBeInTheDocument();
    expect(screen.getByAltText(/patrick before/i)).toHaveAttribute(
      'src',
      '/images/transformations/patrick-before.jpg'
    );
    expect(
      screen.queryByAltText(/patrick additional progress poses/i)
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /the process behind the proof/i })
    ).toBeInTheDocument();
    expect(
      screen
        .getByRole('navigation', { name: /primary navigation/i })
        .querySelector('a[href="/transformations"]')
    ).toHaveAttribute('aria-current', 'page');
    expect(
      screen.getByRole('link', { name: /explore coaching/i })
    ).toHaveAttribute('href', '/coaching');
  });

  it('features Cronometer instead of the newsletter on The Stack', () => {
    window.history.pushState({}, '', '/the-stack');
    render(<App />);

    expect(
      screen.getByText(
        'I earn a commission if you purchase through some of these links and codes.'
      )
    ).toBeInTheDocument();
    expect(screen.getByText('Cronometer')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /cronometer/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /track more than calories/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /try cronometer/i })).toHaveAttribute(
      'href',
      'https://ssqt.co/mzWnRuX'
    );
    expect(
      screen.getByRole('link', { name: /use our tesla referral/i })
    ).toHaveAttribute('href', 'https://ts.la/brian38123');
    expect(
      screen.getByRole('link', { name: /join planet fitness/i })
    ).toHaveAttribute(
      'href',
      'https://www.planetfitness.com/referrals?referralCode=H797HA8P'
    );
    expect(
      screen.getByRole('link', { name: /shop peptide plugs/i })
    ).toHaveAttribute('href', 'https://peptideplugs.com/?ref=MOGLIFE');
    expect(screen.getByText(/10% off with code moglife/i)).toBeInTheDocument();
    expect(screen.queryByText(/bucked up fitness/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /explore bloodwork/i })
    ).toHaveAttribute('href', 'https://vanguardperform.com/?ref=moglife');
    expect(
      screen.getByText(/use code moglife for 10% off at checkout/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(/brian10/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/mog life newsletter/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/subscribe on substack/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/rep fitness/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /disguised alpha/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /shop disguised alpha/i })
    ).toHaveAttribute('href', 'https://disguisedalpha.com/');
    expect(
      screen.getByRole('heading', { level: 2, name: /versa gripps/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /shop versa gripps/i })
    ).toHaveAttribute('href', 'https://www.versagripps.com/');
  });

  it('organizes the complete Amazon edit on The Stack', async () => {
    const user = userEvent.setup();
    const products = AMAZON_CATEGORIES.flatMap((category) => category.products);

    expect(AMAZON_PRODUCT_COUNT).toBe(105);
    expect(new Set(products.map((product) => product.id)).size).toBe(105);
    expect(FEATURED_AMAZON_PRODUCTS.map((product) => product.id)).toEqual([
      'creatine',
      'reebok-nano-x5',
      'walking-pad',
      'core-power',
      'rice-cooker',
      'cyclic-dextrin',
      'versa-grips',
      'lmnt-sparkling',
    ]);

    window.history.pushState({}, '', '/the-stack');
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 2, name: /useful.*worth owning/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/as an amazon associate i earn from qualifying purchases/i)
    ).toBeInTheDocument();

    await user.click(
      screen
        .getByRole('heading', { level: 4, name: 'Supplements & Recovery' })
        .closest('summary')
    );

    expect(
      screen.getByRole('link', { name: /super carb on amazon.*paid link/i })
    ).toHaveAttribute('href', 'https://link.amazon/B09Fatkex');
    expect(screen.getByText(/not medical advice or a universal protocol/i)).toBeInTheDocument();
  });

  it('renders the coaching page with pricing, scope and application flow', () => {
    window.history.pushState({}, '', '/coaching');
    render(<App />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /coaching built around the life you already have/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'MOG LIFE Coaching' })
    ).toBeInTheDocument();
    for (const name of [
      'MOG LIFE Complete',
      'MOG LIFE Monthly',
      'MOG LIFE Natty',
      'MOG LIFE VIP',
    ]) {
      expect(screen.getByRole('heading', { level: 3, name })).toBeInTheDocument();
    }
    expect(screen.getByText('$2,200 — Six Months')).toBeInTheDocument();
    expect(
      screen.getByText('$600 to Start · $600 Month Two · $400/Month Thereafter')
    ).toBeInTheDocument();
    expect(screen.getByText('$275/Month · Three-Month Commitment')).toBeInTheDocument();
    expect(screen.getByText('Or $800 for Three Months Paid Upfront')).toBeInTheDocument();
    expect(screen.getByText('$799/Month · Six-Month Commitment')).toBeInTheDocument();
    expect(screen.getByText('Limited Availability')).toBeInTheDocument();
    expect(screen.getByText('Available by application or invitation.')).toBeInTheDocument();
    expect(screen.getByText('Most popular plan')).toBeInTheDocument();
    expect(screen.getByText(/find your fit/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: /which mog life package is right for you/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Every package is built around the same philosophy: individualized plans, evidence-informed decision-making, and adjustments based on your actual progress.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getAllByText('The Mog Life Manual (full 122-page digital client guide)')
    ).toHaveLength(4);
    expect(screen.queryByText(/mog life merchandise/i)).not.toBeInTheDocument();
    expect(screen.queryByText('$1,500')).not.toBeInTheDocument();
    expect(screen.queryByText('$2,500')).not.toBeInTheDocument();
    expect(screen.getByText(/regrowing his hair/i)).toBeInTheDocument();
    expect(
      screen.getByText(/coaching does not include medical diagnosis or treatment/i)
    ).toBeInTheDocument();
    expect(
      screen
        .getByRole('navigation', { name: /primary navigation/i })
        .querySelector('a[href="/coaching"]')
    ).toHaveAttribute('aria-current', 'page');
    expect(screen.getByLabelText(/email/i)).toBeRequired();

    const ready = screen.getByRole('heading', { name: 'Ready to get started?' });
    const readySection = ready.closest('section');
    expect(readySection.querySelector('a')).toHaveAttribute('href', '#coaching-apply');

    const copyRoot = screen.getByTestId('coaching-copy');
    const visible = copyRoot.textContent;
    const strings = [];
    const walk = (value) => {
      if (typeof value === 'string') strings.push(value);
      else if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === 'object') Object.values(value).forEach(walk);
    };
    walk(coachingCopy);
    let cursor = 0;
    for (const copy of strings) {
      const at = visible.indexOf(copy, cursor);
      expect(at, copy).toBeGreaterThanOrEqual(0);
      cursor = at + copy.length;
    }
  });

  it('shows an error when the form service rejects the application', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));
    render(<App />);

    await user.type(screen.getByLabelText(/name/i), 'Jane Doe');
    await user.type(screen.getByLabelText(/email/i), 'jane@example.com');
    await user.click(screen.getByRole('button', { name: /send my application/i }));

    expect(
      await screen.findByText(/something didn't go through/i)
    ).toHaveAttribute('role', 'alert');
  });

  it('requires contact details for phone and social preferences', async () => {
    const user = userEvent.setup();
    render(<App />);

    const contactMethod = screen.getByLabelText(/how would you like to talk/i);
    expect(screen.getByLabelText(/email.*always required/i)).toBeRequired();

    await user.selectOptions(contactMethod, 'phone');
    expect(screen.getByLabelText(/phone number/i)).toBeRequired();
    expect(screen.queryByLabelText(/twitter.*instagram handle/i)).not.toBeInTheDocument();

    await user.selectOptions(contactMethod, 'social');
    expect(screen.getByLabelText(/twitter.*instagram handle/i)).toBeRequired();
    expect(screen.queryByLabelText(/phone number/i)).not.toBeInTheDocument();
  });

  it('shows and submits the Calendly link for a video call preference', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }));
    render(<App />);

    await user.type(screen.getByLabelText(/name/i), 'Jane Doe');
    await user.type(screen.getByLabelText(/email/i), 'jane@example.com');
    await user.selectOptions(screen.getByLabelText(/how would you like to talk/i), 'video');

    expect(screen.getByRole('link', { name: /choose a time on calendly/i })).toHaveAttribute(
      'href',
      'https://calendly.com/moglifelabs/test-call'
    );

    await user.click(screen.getByRole('button', { name: /send my application/i }));
    await screen.findByRole('heading', { name: /application received/i });

    const submittedData = fetch.mock.calls[0][1].body;
    expect(submittedData.get('preferred_contact_method')).toBe('video');
    expect(submittedData.get('video_call_link')).toBe(
      'https://calendly.com/moglifelabs/test-call'
    );
  });

  it('confirms a successful application and resets the form', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }));
    render(<App />);

    await user.type(screen.getByLabelText(/name/i), 'Jane Doe');
    await user.type(screen.getByLabelText(/email/i), 'jane@example.com');
    await user.click(screen.getByRole('button', { name: /send my application/i }));

    const successHeading = await screen.findByRole('heading', {
      name: /application received/i,
    });
    expect(successHeading).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent(/within 48 hours/i);
    expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: /follow.*moglifelabs.*x/i })[0]
    ).toHaveAttribute('href', 'https://x.com/MogLifeLabs');
    expect(fetch).toHaveBeenCalledWith(
      'https://formspree.io/f/test-form',
      expect.objectContaining({ method: 'POST' })
    );
    const submittedData = fetch.mock.calls[0][1].body;
    expect(submittedData.get('subject')).toBe(
      'New MOG LIFE LABS coaching application'
    );
    expect(submittedData.get('email')).toBe('jane@example.com');
    expect(submittedData.get('source')).toBe('website');
    expect(submittedData.get('landing_page')).toBe('/');
  });

  it('renders the unlisted social landing page and tracks its source', () => {
    window.history.pushState({}, '', '/start?source=instagram');
    const { container } = render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /start here/i })
    ).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: /primary/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /main website/i })).toHaveAttribute(
      'href',
      '/?source=instagram'
    );
    expect(screen.getByRole('link', { name: /the stack/i })).toHaveAttribute(
      'href',
      '/the-stack?source=instagram'
    );
    expect(container.querySelector('input[name="source"]')).toHaveValue('instagram');
    expect(container.querySelector('input[name="landing_page"]')).toHaveValue('/start');
    expect(
      screen.getByLabelText(/substack link coming soon/i)
    ).toBeInTheDocument();
  });
});
