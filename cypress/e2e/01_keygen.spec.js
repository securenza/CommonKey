/// <reference types="cypress" />

describe('Key Generation Flow', () => {
  it('generates a key pair and verifies download buttons', () => {
    cy.visit('/?simulateEntropy=1');
    cy.get('#nav-keygen').click();
    cy.get('#gen-name').type('Test User');
    cy.get('#gen-email').type('test@example.com');
    cy.get('#form-keygen button[type="submit"]').click();
    cy.get('#output-keygen', { timeout: 60000 }).should('not.have.text', '');
    cy.get('#download-pub').should('be.visible').and('not.have.class', 'hidden');
    cy.get('#download-priv').should('be.visible').and('not.have.class', 'hidden');
  });
});