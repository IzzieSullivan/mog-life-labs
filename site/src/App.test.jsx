import { render, screen, waitFor, within } from '@testing-library/react';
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
      screen.getByRole('heading', { name: /this was me at 40\. this was me at 41/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Age 40')).toBeInTheDocument();
    expect(screen.getByText('Age 41')).toBeInTheDocument();
    expect(screen.getAllByText(/approximately 16 months apart/i).length).toBeGreaterThan(0);
    expect(
      screen.getByRole('heading', { name: /the stuff your plan doesn't tell you/i })
    ).toBeInTheDocument();
    expect(screen.getByAltText(/manual page 55 on eating out and travel/i)).toHaveAttribute(
      'src',
      '/manual-preview/eating-out-travel.jpg'
    );
    expect(
      screen.getByText(
        'Muscle development, body composition, training, nutrition and cardio. Building the physique you actually want.'
      )
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /this should be fun/i })).toBeInTheDocument();
    expect(screen.queryByText(/results vary\. effort doesn't/i)).not.toBeInTheDocument();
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
    expect(screen.queryByLabelText(/how serious are you/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/tell me a little about yourself and your goals/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Your name')).toBeInTheDocument();
    const photoHeading = screen.getByRole('heading', { name: /this was me at 40/i });
    const manualHeading = screen.getByRole('heading', { name: /the stuff your plan doesn't tell you/i });
    expect(photoHeading.compareDocumentPosition(manualHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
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
    expect(within(primaryNav).getByRole('link', { name: /get started/i })).toHaveAttribute('href', '/coaching#mog-life-complete');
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
    expect(screen.getByText('Training and building muscle')).toBeInTheDocument();
    expect(
      screen.getByText('Advanced bodybuilding tools and health considerations')
    ).toBeInTheDocument();
    expect(screen.getByAltText(/manual page 22 on progressive overload/i)).toHaveAttribute(
      'src',
      '/manual-preview/progressive-overload.jpg'
    );
    expect(screen.getByAltText(/manual page 44 on different types of carbs/i)).toHaveAttribute(
      'src',
      '/manual-preview/different-types-of-carbs.jpg'
    );
    expect(screen.getByAltText(/manual page 61 on side sleeping and shoulders/i)).toHaveAttribute(
      'src',
      '/manual-preview/side-sleeping-shoulders.jpg'
    );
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
      await screen.findByRole('heading', { name: /check your inbox/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/your copy of the mog life manual is on its way/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /download the manual \(pdf, ~22 mb\)/i })
    ).toHaveAttribute('href', 'https://example.test/manual.pdf');
    expect(screen.getByText(/know a guy who could use this/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /copy manual link/i })).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: /explore coaching/i }).some(
        (link) => link.getAttribute('href') === '/coaching'
      )
    ).toBe(true);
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

  it('does not show the inbox confirmation when email delivery is not accepted', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          ok: true,
          downloadUrl: 'https://example.test/manual.pdf',
          emailQueued: false,
          emailStatus: 'not_sent',
        }),
      })
    );
    window.history.pushState({}, '', '/manual');
    render(<App />);

    await user.type(screen.getByLabelText(/your email address/i), 'preview@example.com');
    await user.click(screen.getByRole('button', { name: /send me the manual/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/email could not be sent/i);
    expect(screen.queryByRole('heading', { name: /check your inbox/i })).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /download the manual \(pdf, ~22 mb\)/i })
    ).toHaveAttribute('href', 'https://example.test/manual.pdf');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('renders the standalone about page', () => {
    window.history.pushState({}, '', '/about');
    render(<App />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /i got serious about bodybuilding at 40/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByAltText(/brian and izzie sullivan/i)).toHaveAttribute(
      'src',
      '/images/brian-izzie-about.jpg'
    );
    expect(
      screen.getByRole('heading', {
        name: /it was never just about looking good in the gym/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByAltText(/gray t-shirt before his transformation/i)).toHaveAttribute(
      'src',
      '/images/about/brian-before-clothed.webp'
    );
    expect(screen.getByAltText(/black t-shirt after his transformation/i)).toHaveAttribute(
      'src',
      '/images/about/brian-casual.webp'
    );
    expect(screen.getByAltText(/white button-down shirt after his transformation/i)).toHaveAttribute(
      'src',
      '/images/about/brian-dressed-up.webp'
    );
    expect(screen.getByText('After / Casual')).toBeInTheDocument();
    expect(screen.getByText('After / Dressed up')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /see client transformations/i })).toHaveAttribute(
      'href',
      '/transformations'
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
      screen.getByRole('heading', { level: 1, name: /transformations/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Patrick' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Brian' })
    ).toBeInTheDocument();
    expect(screen.queryByText('7 months')).not.toBeInTheDocument();
    expect(screen.getByText('3 months')).toBeInTheDocument();
    expect(screen.getByText(/just under 4 months/i)).toBeInTheDocument();
    expect(screen.getByText(/21 lbs down/i)).toBeInTheDocument();
    expect(document.querySelectorAll('.results-case')).toHaveLength(7);
    expect(screen.getAllByText('Coaching ongoing')).toHaveLength(6);
    expect(screen.getByAltText(/security professional at 201 lb/i)).toHaveAttribute('src', '/images/transformations/client-07-after-anonymous.webp');
    expect(document.querySelector('.results-case__photos--landscape')).toBeInTheDocument();
    expect(screen.getAllByText(/approximately 16 months apart/i).length).toBeGreaterThan(0);
    expect(screen.getByText('184 lb — Starting point')).toBeInTheDocument();
    expect(screen.getByText('172 lb — End of cut')).toBeInTheDocument();
    expect(screen.getByText('183 lb — Growing phase')).toBeInTheDocument();
    expect(screen.getByText(/4-month cut · 4-month growth phase/i)).toBeInTheDocument();
    expect(
      screen.getByText('Nearly the same body weight. A completely different physique.')
    ).toBeInTheDocument();
    expect(screen.queryByText(/coming soon/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/withheld/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/ron|chris|thomas/i)).not.toBeInTheDocument();
    expect(screen.getByAltText(/patrick at 184 lb, starting point/i)).toHaveAttribute(
      'src',
      '/photos/patrick-stage1-184lb.jpg'
    );
    expect(screen.getByAltText(/patrick at 172 lb, end of cut/i)).toHaveAttribute(
      'src',
      '/photos/patrick-stage2-172lb.jpg'
    );
    expect(screen.getByAltText(/patrick at 183 lb, growing phase/i)).toHaveAttribute(
      'src',
      '/photos/patrick-stage3-183lb.jpg'
    );
    expect(
      screen.queryByRole('heading', { name: /the process behind the proof/i })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /want to work with me/i })).toBeInTheDocument();
    expect(
      screen
        .getByRole('navigation', { name: /primary navigation/i })
        .querySelector('a[href="/transformations"]')
    ).toHaveAttribute('aria-current', 'page');
    expect(
      screen.getByRole('link', { name: /explore coaching/i })
    ).toHaveAttribute('href', '/coaching');
  });

  it('features verified referrals with clear paid-link disclosures on The Stack', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/the-stack');
    render(<App />);

    expect(
      screen.getByText(
        'I earn a commission on purchases made through some of these links and codes.'
      )
    ).toBeInTheDocument();
    expect(screen.getByText('Cronometer')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /cronometer/i })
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
    expect(screen.queryByRole('link', { name: /shop peptide plugs/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /shop disguised alpha/i })).not.toBeInTheDocument();
    expect(screen.getAllByText('Paid link').length).toBeGreaterThan(1);
    await user.click(screen.getByRole('button', { name: /copy code moglife/i }));
    expect(screen.getByRole('button', { name: /copy code moglife/i })).toHaveTextContent('Copied!');
    expect(await navigator.clipboard.readText()).toBe('MOGLIFE');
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
      screen.getByRole('heading', { level: 2, name: /versa gripps/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /shop versa gripps/i })
    ).toHaveAttribute('href', 'https://www.versagripps.com/');
    expect(
      screen.getByRole('heading', { level: 2, name: /^tyr$/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/\$10 off your first order/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/enter your email in the popup/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/first-order referral offer\. programs and terms can change/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /shop tyr/i })
    ).toHaveAttribute('href', 'https://oken.do/znjbujof');
    expect(screen.queryByText(/discount code is coming soon/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/mog pick/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/use your judgment/i)).not.toBeInTheDocument();
    expect(screen.getAllByText('Steps while working.').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Easy rice at hand.').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Less grip limitation.').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Versatile lifting and light cardio.').length).toBeGreaterThan(0);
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
      screen.getByRole('heading', { level: 2, name: /the full collection/i })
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
      screen.getByText('$600/month for the first two months')
    ).toBeInTheDocument();
    expect(screen.getByText('Then $400/month · Two-month minimum')).toBeInTheDocument();
    expect(screen.getByText('Two-month minimum. No separate setup fee.')).toBeInTheDocument();
    expect(screen.queryByText(/one-time \$400 onboarding fee/i)).not.toBeInTheDocument();
    expect(screen.getByText('$800 — Three Months')).toBeInTheDocument();
    expect(screen.queryByText(/\$275/)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Specialized coaching options' })).toBeInTheDocument();
    expect(document.querySelectorAll('.coaching-options__grid--primary article')).toHaveLength(2);
    expect(document.querySelectorAll('.coaching-options__grid--specialized article')).toHaveLength(2);
    expect(screen.getByText('$799/Month · Six-Month Commitment')).toBeInTheDocument();
    expect(screen.getByText('Limited Availability')).toBeInTheDocument();
    expect(screen.getByText('Available by application or invitation.')).toBeInTheDocument();
    expect(screen.getByText('Most popular plan')).toBeInTheDocument();
    expect(document.getElementById('mog-life-complete')).toHaveTextContent('MOG LIFE Complete');
    const patrickHeading = screen.getByRole('heading', { level: 2, name: 'Patrick' });
    const packagesHeading = screen.getByRole('heading', {
      level: 2,
      name: 'MOG LIFE Coaching',
    });
    expect(
      patrickHeading.compareDocumentPosition(packagesHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      packagesHeading.compareDocumentPosition(
        screen.getByRole('heading', { level: 2, name: /compare the packages/i })
      ) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(screen.getByText('184 lb — Starting point')).toBeInTheDocument();
    expect(screen.getByText('172 lb — End of cut')).toBeInTheDocument();
    expect(screen.getByText('183 lb — Growing phase')).toBeInTheDocument();
    expect(screen.getByText(/4-month cut · 4-month growth phase/i)).toBeInTheDocument();
    expect(
      screen.getByText('Nearly the same body weight. A completely different physique.')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /compare the packages/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('table', { name: /package comparison/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Complete' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'Formal check-ins' })).toBeInTheDocument();
    expect(screen.getByText('Twice weekly')).toBeInTheDocument();
    expect(screen.getByText('Monthly + as needed')).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: /which mog life package is right for you/i,
      })
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/find your fit/i)).not.toBeInTheDocument();
    expect(
      screen.getAllByText('The Mog Life Manual (full 122-page digital client guide)')
    ).toHaveLength(4);
    expect(screen.queryByText(/mog life merchandise/i)).not.toBeInTheDocument();
    expect(screen.queryByText('$1,500')).not.toBeInTheDocument();
    expect(screen.queryByText('$2,500')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /what coaching is like/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /weekly check-ins. ongoing communication/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /natural & enhanced bodybuilding/i })).toBeInTheDocument();
    expect(screen.getByText(/you don't have to wait until your check-in/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /look better. feel sharper/i })).not.toBeInTheDocument();
    expect(
      screen.getByText(/coaching does not include medical diagnosis or treatment/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(/no template\. no autopilot/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/assess\. execute\. adjust/i)).not.toBeInTheDocument();
    expect(
      screen.queryByText(/communicate honestly\. execute consistently/i)
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(
        'Energy, sleep, recovery and health. Looking better should go hand in hand with feeling better.'
      )
    ).toBeInTheDocument();
    expect(
      screen
        .getByRole('navigation', { name: /primary navigation/i })
        .querySelector('a[href="/coaching"]')
    ).toHaveAttribute('aria-current', 'page');
    expect(screen.getByLabelText(/email/i)).toBeRequired();

    for (const pkg of coachingCopy.packages) {
      const card = screen.getByRole('heading', { level: 3, name: pkg.name }).closest('article');
      expect(within(card).getByText(`Check-ins: ${pkg.checkIns}`)).toBeInTheDocument();
      if (pkg.name === 'MOG LIFE Complete') {
        const buyNow = within(card).getByRole('link', { name: /^get started$/i });
        expect(buyNow).toHaveAttribute('href', 'https://square.link/u/WOC4oVRO');
        expect(buyNow).toHaveAttribute('target', '_blank');
        expect(buyNow).toHaveAttribute('rel', 'noopener noreferrer');
        expect(
          within(card).getByRole('link', { name: /let's talk first/i })
        ).toHaveAttribute('href', '#coaching-apply');
        expect(
          within(card).queryByRole('link', { name: /apply for coaching/i })
        ).not.toBeInTheDocument();
      } else {
        expect(within(card).getByRole('link', { name: /apply for coaching/i })).toHaveAttribute('href', '#coaching-apply');
        expect(within(card).queryByRole('link', { name: /^get started$/i })).not.toBeInTheDocument();
        expect(
          within(card).queryByRole('link', { name: /let's talk first/i })
        ).not.toBeInTheDocument();
      }
      for (const price of pkg.prices) {
        expect(within(card).getByText(price)).toBeInTheDocument();
      }
      expect(card.textContent).toContain(pkg.includedHeading);
      for (const inclusion of pkg.included) {
        // The lead-in and description are deliberately rendered as separate inline nodes.
        expect(card.textContent.replace(/:\s*/g, ': ')).toContain(inclusion);
      }
    }
    expect(screen.getByRole('heading', { level: 3, name: 'MOG LIFE Complete' }).closest('article')).toHaveClass('coaching-option--featured');
    expect(within(document.getElementById('mog-life-complete')).getByRole('link', { name: /^get started$/i })).toHaveAttribute(
      'href',
      'https://square.link/u/WOC4oVRO'
    );
    expect(screen.queryByRole('link', { name: /start coaching|pay now/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/how serious are you/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/tell me a little about yourself and your goals/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Your name')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^@MogLifeLabs$/ })).toHaveAttribute('href', 'https://x.com/MogLifeLabs');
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
    expect(screen.getByRole('status')).toHaveTextContent(/get back to you through your preferred contact method/i);
    expect(screen.queryByText(/48 hours/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/48-hour/i)).not.toBeInTheDocument();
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
    expect(submittedData.has('seriousness')).toBe(false);
    expect(submittedData.get('source')).toBe('website');
    expect(submittedData.get('landing_page')).toBe('/');
  });

  it('renders the unlisted social landing page and tracks its source', () => {
    window.history.pushState({}, '', '/start?source=instagram');
    const { container } = render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /i get normal dudes jacked/i })
    ).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: /primary/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/from instagram/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/from direct/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /get the free manual/i })).toHaveAttribute(
      'href',
      '/manual?source=instagram'
    );
    expect(screen.getByRole('link', { name: /explore coaching/i })).toHaveAttribute(
      'href',
      '/coaching?source=instagram'
    );
    expect(screen.getByRole('link', { name: /transformations/i })).toHaveAttribute(
      'href',
      '/transformations?source=instagram'
    );
    expect(screen.getByRole('link', { name: /the stack/i })).toHaveAttribute(
      'href',
      '/the-stack?source=instagram'
    );
    expect(screen.getByRole('link', { name: /^x$/i })).toHaveAttribute(
      'href',
      'https://x.com/MogLifeLabs'
    );
    expect(screen.getByRole('link', { name: /instagram/i })).toHaveAttribute(
      'href',
      'https://www.instagram.com/moglifelabs/'
    );
    expect(container.querySelector('input[name="email"]')).not.toBeInTheDocument();
  });
});
