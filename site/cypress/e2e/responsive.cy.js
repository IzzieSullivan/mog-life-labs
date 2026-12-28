const viewports = [
  { label: 'mobile', width: 375, height: 812 },
  { label: 'tablet', width: 768, height: 1024 },
  { label: 'desktop', width: 1280, height: 900 },
];

function expectNoOverflow(width) {
  cy.window().then((win) => {
    expect(win.document.documentElement.scrollWidth).to.be.lte(width + 1);
  });
}

describe('responsive landing page', () => {
  beforeEach(() => {
    cy.intercept('GET', 'https://www.googletagmanager.com/**', {
      statusCode: 204,
      body: '',
    });
    cy.intercept({ hostname: /google-analytics\.com$/ }, { statusCode: 204, body: '' });
  });

  viewports.forEach(({ label, width, height }) => {
    it(`has no horizontal overflow on ${label}`, () => {
      cy.viewport(width, height);
      cy.visit('/');

      cy.contains('h1', 'Build a great physique').should('be.visible');
      cy.contains('h2', 'This was me at 40. This was me at 41.').should('be.visible');
      cy.contains("The stuff your plan doesn't tell you.").should('be.visible');
      cy.get('img[src="/manual-preview/eating-out-travel.jpg"]').should('be.visible');
      cy.contains('Apply for coaching.').should('be.visible');
      cy.contains('Results vary. Effort doesn\'t.').should('not.exist');
      expectNoOverflow(width);
    });
  });

  it('uses the mobile nav menu below the tablet breakpoint', () => {
    cy.viewport(375, 812);
    cy.visit('/');

    cy.get('button[aria-label="Open menu"]').as('toggle');
    cy.get('@toggle').should('have.attr', 'aria-expanded', 'false');
    cy.get('@toggle').click();
    cy.contains('a', 'The Manual').should('have.focus');
    cy.contains('a', 'About Brian').should('be.visible').click();
    cy.get('button[aria-label="Open menu"]').should(
      'have.attr',
      'aria-expanded',
      'false'
    );
  });

  it('supports keyboard navigation and visible focus', () => {
    cy.viewport(375, 812);
    cy.visit('/');

    cy.contains('a', 'Skip to main content').focus().should('have.focus');
    cy.get('button[aria-label="Open menu"]').click();
    cy.contains('a', 'The Manual').should('have.focus');
    cy.focused().type('{esc}');
    cy.get('button[aria-label="Open menu"]').should('have.focus');
  });

  viewports.forEach(({ label, width, height }) => {
    it(`renders the manual page without horizontal overflow on ${label}`, () => {
      cy.viewport(width, height);
      cy.visit('/manual');

      cy.contains('h1', "What your training and nutrition plan").should('be.visible');
      cy.contains('Not another five-page ebook.').should('be.visible');
      cy.contains('button', 'Send me the manual').should('be.visible');
      cy.contains('Training and building muscle').should('be.visible');
      cy.contains('Advanced bodybuilding tools and health considerations').should('be.visible');
      cy.get('img[src="/manual-preview/progressive-overload.jpg"]').should('exist');
      cy.get('img[src="/manual-preview/different-types-of-carbs.jpg"]').should('exist');
      cy.get('img[src="/manual-preview/side-sleeping-shoulders.jpg"]').should('exist');
      cy.get('#manual-first-name').should('not.exist');
      cy.get('#manual-marketing-optin').should('not.be.checked');
      cy.contains("We'll send you the manual and show you a download link. No payment required.").should(
        'be.visible'
      );
      expectNoOverflow(width);
    });
  });

  viewports.forEach(({ label, width, height }) => {
    it(`renders transformations without horizontal overflow on ${label}`, () => {
      cy.viewport(width, height);
      cy.visit('/transformations');

      cy.contains('h1', 'Transformations').should('be.visible');
      cy.contains('h2', 'Patrick').should('be.visible');
      cy.contains('h2', 'Brian').should('be.visible');
      cy.contains('184 lb — Starting point').should('be.visible');
      cy.contains('4-month cut · 4-month growth phase').should('be.visible');
      cy.get('.results-case').should('have.length', 7);
      cy.get('.results-case__photos--landscape img').should('have.length', 2);
      cy.get('img[src="/photos/patrick-stage1-184lb.jpg"]').should('be.visible');
      cy.get('img[src="/photos/patrick-stage2-172lb.jpg"]').should('be.visible');
      cy.get('img[src="/photos/patrick-stage3-183lb.jpg"]').should('be.visible');
      cy.contains('The process behind the proof.').should('not.exist');
      cy.contains('Want to work with me?').should('be.visible');
      expectNoOverflow(width);
    });
  });

  viewports.forEach(({ label, width, height }) => {
    it(`renders The Stack without horizontal overflow on ${label}`, () => {
      cy.viewport(width, height);
      cy.visit('/the-stack');

      cy.contains('h1', 'The Stack').should('be.visible');
      cy.contains('h2', 'Vanguard Performance Labs').should('be.visible');
      cy.contains('Use code MOGLIFE for 10% off at checkout.').should('be.visible');
      cy.contains('BRIAN10').should('not.exist');
      cy.contains(
        'I earn a commission on purchases made through some of these links and codes.'
      ).should('be.visible');
      cy.contains('h2', 'Peptide Plugs').should('not.exist');
      cy.contains('h2', 'Cronometer').should('be.visible');
      cy.contains('h2', 'Planet Fitness').should('be.visible');
      cy.contains('h2', 'Tesla').should('be.visible');
      cy.contains('h2', 'Disguised Alpha').should('not.exist');
      cy.contains('h2', 'Versa Gripps').should('be.visible');
      cy.contains('h2', 'TYR').should('be.visible');
      cy.contains('$10 off your first order').should('be.visible');
      cy.contains('a', 'Shop TYR').should(
        'have.attr',
        'href',
        'https://oken.do/znjbujof'
      );
      cy.contains('h2', 'REP Fitness').should('not.exist');
      cy.contains('button', 'Copy code').should('be.visible');
      cy.contains('As an Amazon Associate').should('be.visible');
      cy.contains('h2', 'Brian’s shortlist.').should('be.visible');
      cy.contains('A discount code is coming soon.').should('not.exist');
      cy.contains('Use your judgment.').should('not.exist');
      cy.contains('MOG PICK').should('not.exist');
      cy.contains('summary', 'Supplements & Recovery').click();
      cy.contains('h5', 'Creatine').should('be.visible');
      cy.get('a[aria-label="Super Carb on Amazon (paid link)"]').should(
        'have.attr',
        'href',
        'https://link.amazon/B09Fatkex'
      );
      expectNoOverflow(width);
    });
  });

  viewports.forEach(({ label, width, height }) => {
    it(`renders the about page without horizontal overflow on ${label}`, () => {
      cy.viewport(width, height);
      cy.visit('/about');

      cy.contains('h1', 'I got serious about bodybuilding at 40.').should('be.visible');
      cy.contains('About Brian Sullivan').should('be.visible');
      cy.get('img[src="/images/brian-izzie-about.jpg"]').should('be.visible');
      expectNoOverflow(width);
    });
  });

  viewports.forEach(({ label, width, height }) => {
    it(`renders the privacy page without horizontal overflow on ${label}`, () => {
      cy.viewport(width, height);
      cy.visit('/privacy');

      cy.contains('h1', 'Privacy Policy.').should('be.visible');
      cy.contains('Legal & Data').should('be.visible');
      cy.contains('Questions about your data?').should('be.visible');
      cy.contains('Privacy draft').should('not.exist');
      expectNoOverflow(width);
    });
  });

  it('keeps the desktop nav on one line at 1024px', () => {
    cy.viewport(1024, 768);
    cy.visit('/');
    cy.get('button[aria-label="Open menu"]').should('not.be.visible');
    cy.get('nav[aria-label="Primary navigation"]').should('be.visible');
    expectNoOverflow(1024);
  });

  viewports.forEach(({ label, width, height }) => {
    it(`renders coaching without horizontal overflow on ${label}`, () => {
      cy.viewport(width, height);
      cy.visit('/coaching');

      cy.contains('h1', 'Coaching built around the life you already have.').should(
        'be.visible'
      );
      cy.contains('h2', 'What coaching is like.').should('be.visible');
      cy.contains('Weekly check-ins. Ongoing communication.').should('be.visible');
      cy.contains('No template. No autopilot.').should('not.exist');
      cy.contains('h2', 'Patrick').should('be.visible');
      cy.contains('184 lb — Starting point').should('be.visible');
      cy.contains('4-month cut · 4-month growth phase').should('be.visible');
      cy.get('.results-case').should('have.length', 1);
      cy.get('.results-case__photos--three img').should('have.length', 3);
      cy.contains('h2', 'MOG LIFE Coaching').should('be.visible');
      cy.contains('h2', 'Compare the packages').should('be.visible');
      cy.get('.coaching-compare__table').should('be.visible');
      cy.contains('th', 'Formal check-ins').scrollIntoView().should('exist');
      cy.contains('Twice weekly').scrollIntoView().should('exist');
      cy.contains('Which MOG LIFE Package Is Right for You?').should('not.exist');
      cy.get('.coaching-guide__cell').should('not.exist');
      cy.contains('h3', 'MOG LIFE Complete').should('be.visible');
      cy.contains('h3', 'MOG LIFE Monthly').should('be.visible');
      cy.contains('h3', 'MOG LIFE Natty').should('be.visible');
      cy.contains('h3', 'MOG LIFE VIP').should('be.visible');
      cy.contains('$2,200 — Six Months').should('be.visible');
      cy.contains('$600/month for the first two months').should(
        'be.visible'
      );
      cy.contains('$800 — Three Months').should('be.visible');
      cy.contains('$275/Month').should('not.exist');
      cy.contains('h2', 'Specialized coaching options').should('be.visible');
      cy.get('.coaching-options__grid--primary article').should('have.length', 2);
      cy.get('.coaching-options__grid--specialized article').should('have.length', 2);
      cy.get('.coaching-option--featured summary').click();
      cy.get('.coaching-option--featured .coaching-package__body').should('be.visible');
      cy.get('.coaching-option--featured summary').click();
      cy.contains('$799/Month · Six-Month Commitment').should('be.visible');
      cy.contains('Limited Availability').should('be.visible');
      cy.contains('Available by application or invitation.').should('be.visible');
      cy.contains('Then $400/month · Two-month minimum').should('be.visible');
      cy.get('#seriousness').should('not.exist');
      cy.contains('Tell me a little about yourself and your goals.').should('be.visible');
      cy.get('.coaching-option--featured').should('have.length', 1);
      cy.get('.coaching-option--featured').within(() => {
        cy.contains('a', 'Get started')
          .should('have.attr', 'href', 'https://square.link/u/WOC4oVRO')
          .and('have.attr', 'target', '_blank')
          .and('have.attr', 'rel', 'noopener noreferrer');
        cy.contains('a', "Let's talk first").should(
          'have.attr',
          'href',
          '#coaching-apply'
        );
        cy.contains('a', 'Apply for coaching').should('not.exist');
      });
      ['MOG LIFE Monthly', 'MOG LIFE Natty', 'MOG LIFE VIP'].forEach((name) => {
        cy.contains('h3', name)
          .closest('article')
          .within(() => {
            cy.contains('a', 'Apply for coaching').should(
              'have.attr',
              'href',
              '#coaching-apply'
            );
            cy.contains('a', 'Get started').should('not.exist');
            cy.contains('a', "Let's talk first").should('not.exist');
          });
      });
      cy.contains('$1,500').should('not.exist');
      cy.contains('$2,500').should('not.exist');
      expectNoOverflow(width);
    });
  });

  viewports.forEach(({ label, width, height }) => {
    it(`renders the social start page without horizontal overflow on ${label}`, () => {
      cy.viewport(width, height);
      cy.visit('/start?source=instagram');

      cy.contains('h1', 'I get normal dudes jacked').should('be.visible');
      cy.contains('FROM INSTAGRAM').should('not.exist');
      cy.contains('FROM DIRECT').should('not.exist');
      cy.contains('a', 'Get the Free Manual').should(
        'have.attr',
        'href',
        '/manual?source=instagram'
      );
      cy.contains('a', 'Explore Coaching').should(
        'have.attr',
        'href',
        '/coaching?source=instagram'
      );
      cy.contains('a', 'The Stack').should(
        'have.attr',
        'href',
        '/the-stack?source=instagram'
      );
      cy.get('input[name="email"]').should('not.exist');
      cy.get('.site-header').should('not.exist');
      expectNoOverflow(width);
    });
  });

  it('submits the application form successfully on mobile', () => {
    cy.viewport(390, 844);
    cy.intercept('POST', 'https://formspree.io/f/test-form', {
      statusCode: 200,
      body: { ok: true },
    }).as('submitApplication');
    cy.visit('/');

    cy.get('input[name="name"]').type('Jane Doe');
    cy.get('input[name="email"]').type('jane@example.com');
    cy.contains('button', 'Send My Application').click();
    cy.wait('@submitApplication')
      .its('request.body')
      .should('include', 'New MOG LIFE LABS coaching application');
    cy.contains('h3', 'Application received.').should('be.visible');
    cy.get('input[name="name"]').should('not.exist');
    cy.get('input[name="email"]').should('not.exist');
  });

  it('submits the manual form and shows the download state', () => {
    cy.viewport(390, 844);
    cy.intercept('POST', '/api/manual-download', {
      statusCode: 200,
      body: {
        ok: true,
        downloadUrl: 'https://example.test/manual.pdf',
        emailQueued: true,
        emailStatus: 'accepted',
      },
    }).as('manualDownload');
    cy.visit('/manual');
    cy.get('#manual-email').type('preview@example.com');
    cy.contains('button', 'Send me the manual').click();
    cy.wait('@manualDownload');
    cy.contains('h2', 'Check your inbox.').should('be.visible');
    cy.contains('Your copy of The Mog Life Manual is on its way.').should('be.visible');
    cy.contains('a', 'Download the manual (PDF, ~22 MB)').should(
      'have.attr',
      'href',
      'https://example.test/manual.pdf'
    );
    cy.contains('Know a guy who could use this?').should('be.visible');
    cy.contains('button', 'Copy manual link').should('be.visible');
    cy.contains('a', 'Explore coaching').should('have.attr', 'href', '/coaching');
  });
});
