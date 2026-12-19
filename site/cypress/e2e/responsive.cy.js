const viewports = [
  { label: 'mobile', width: 375, height: 812 },
  { label: 'tablet', width: 768, height: 1024 },
  { label: 'desktop', width: 1280, height: 900 },
];

describe('responsive landing page', () => {
  viewports.forEach(({ label, width, height }) => {
    it(`has no horizontal overflow on ${label}`, () => {
      cy.viewport(width, height);
      cy.visit('/');

      cy.contains('h1', 'Look like').should('be.visible');
      cy.contains('Receipts, not').should('be.visible');
      cy.contains('Apply.').should('be.visible');
      cy.window().then((win) => {
        expect(win.document.documentElement.scrollWidth).to.be.lte(width);
      });
    });
  });

  it('aligns the desktop nav CTA with the content frame', () => {
    cy.viewport(1280, 900);
    cy.visit('/');

    cy.get('.hero').then(($hero) => {
      cy.get('.btn--nav').then(($button) => {
        const heroRight = Math.round($hero[0].getBoundingClientRect().right);
        const buttonRight = Math.round($button[0].getBoundingClientRect().right);

        expect(buttonRight).to.equal(heroRight);
      });
    });
  });

  it('uses the mobile nav menu below the tablet breakpoint', () => {
    cy.viewport(375, 812);
    cy.visit('/');

    cy.get('button[aria-label="Open menu"]').as('toggle');
    cy.get('@toggle').should('have.attr', 'aria-expanded', 'false');
    cy.get('@toggle').click();
    cy.contains('a', 'Transformations').should('have.focus');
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
    cy.contains('a', 'Transformations').should('have.focus');
    cy.focused().type('{esc}');
    cy.get('button[aria-label="Open menu"]').should('have.focus');
  });

  viewports.forEach(({ label, width, height }) => {
    it(`renders transformations without horizontal overflow on ${label}`, () => {
      cy.viewport(width, height);
      cy.visit('/transformations');

      cy.contains('h1', 'Proof takes work.').should('be.visible');
      cy.contains('h2', 'Patrick').should('be.visible');
      cy.contains('h2', 'Brian').should('be.visible');
      cy.contains('The process behind the proof.').should('be.visible');
      cy.window().then((win) => {
        expect(win.document.documentElement.scrollWidth).to.be.lte(width);
      });
    });
  });

  viewports.forEach(({ label, width, height }) => {
    it(`renders The Stack without horizontal overflow on ${label}`, () => {
      cy.viewport(width, height);
      cy.visit('/the-stack');

      cy.contains('h1', 'The Stack').should('be.visible');
      cy.contains('h2', 'Vanguard Performance Labs').should('be.visible');
      cy.contains('h2', 'Peptide Plugs').should('be.visible');
      cy.contains('h2', 'Cronometer').should('be.visible');
      cy.contains('h2', 'Planet Fitness').should('be.visible');
      cy.contains('h2', 'Tesla').should('be.visible');
      cy.contains('h2', 'REP Fitness').should('be.visible');
      cy.contains('h2', 'Disguised Alpha').should('be.visible');
      cy.contains('h3', '10% off your first order.').should('be.visible');
      cy.contains(
        'Use code MOGLIFE at checkout for 10% off your first Disguised Alpha order.'
      ).should('be.visible');
      cy.contains('a', 'Shop Disguised Alpha').should(
        'have.attr',
        'href',
        'https://disguisedalpha.com/'
      );
      cy.contains('h2', 'Versa Gripps').should('be.visible');
      cy.contains('h3', 'Stop losing the set to your grip.').should('be.visible');
      cy.contains(
        'All-in-one lifting grips that replace straps, hooks, and gloves.'
      ).should('be.visible');
      cy.contains('A discount code is coming soon.').should('be.visible');
      cy.contains('a', 'Shop Versa Gripps').should(
        'have.attr',
        'href',
        'https://www.versagripps.com/'
      );
      cy.contains('button', 'Copy code').should('be.visible');
      cy.contains('As an Amazon Associate').should('be.visible');
      cy.contains('h3', 'Brian’s shortlist.').should('be.visible');
      cy.contains('summary', 'Supplements & Recovery').click();
      cy.contains('h5', 'Creatine').should('be.visible');
      cy.get('a[aria-label="Super Carb on Amazon (paid link)"]').should(
        'have.attr',
        'href',
        'https://link.amazon/B09Fatkex'
      );
      cy.window().then((win) => {
        expect(win.document.documentElement.scrollWidth).to.be.lte(width);
      });
    });
  });

  viewports.forEach(({ label, width, height }) => {
    it(`renders coaching without horizontal overflow on ${label}`, () => {
      cy.viewport(width, height);
      cy.visit('/coaching');

      cy.contains('h1', 'Build the body.').should('be.visible');
      cy.contains('h2', 'No template. No autopilot.').should('be.visible');
      cy.contains('h2', 'MOG LIFE Coaching').should('be.visible');
      cy.contains('h3', 'MOG LIFE Complete').should('be.visible');
      cy.contains('h3', 'MOG LIFE Monthly').should('be.visible');
      cy.contains('h3', 'MOG LIFE Natty').should('be.visible');
      cy.contains('h3', 'MOG LIFE VIP').should('be.visible');
      cy.contains('$2,200 — Six Months').should('be.visible');
      cy.contains('$600 to Start · $600 Month Two · $400/Month Thereafter').should(
        'be.visible'
      );
      cy.contains('$275/Month · Three-Month Commitment').should('be.visible');
      cy.contains('$799/Month · Six-Month Commitment').should('be.visible');
      cy.contains('Limited Availability').should('be.visible');
      cy.contains('Available by application or invitation.').should('be.visible');
      cy.contains('Ready to get started?').should('be.visible');
      cy.contains('$1,500').should('not.exist');
      cy.contains('$2,500').should('not.exist');
      cy.window().then((win) => {
        expect(win.document.documentElement.scrollWidth).to.be.lte(width);
      });
    });
  });

  viewports.forEach(({ label, width, height }) => {
    it(`renders the social start page without horizontal overflow on ${label}`, () => {
      cy.viewport(width, height);
      cy.visit('/start?source=instagram');

      cy.contains('h1', 'Start here.').should('be.visible');
      cy.contains('a', 'Main website').should(
        'have.attr',
        'href',
        '/?source=instagram'
      );
      cy.contains('a', 'The Stack').should(
        'have.attr',
        'href',
        '/the-stack?source=instagram'
      );
      cy.get('input[name="source"]').should('have.value', 'instagram');
      cy.get('input[name="landing_page"]').should('have.value', '/start');
      cy.get('.nav').should('not.exist');
      cy.window().then((win) => {
        expect(win.document.documentElement.scrollWidth).to.be.lte(width);
      });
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
});
