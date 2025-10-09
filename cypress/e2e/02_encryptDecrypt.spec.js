/// <reference types="cypress" />

describe('Encryption & Decryption Flow', () => {
  it('encrypts and then decrypts a message end-to-end', () => {
    // Generate a key pair first
    cy.visit('/?simulateEntropy=1');
    cy.get('#nav-keygen').click();
    cy.get('#gen-name').type('E2E User');
    cy.get('#gen-email').type('e2e@example.com');
    cy.get('#form-keygen button[type="submit"]').click();
    cy.get('#output-keygen', { timeout: 60000 })
      .should('not.be.empty')
      .invoke('text')
      .then((keyText) => {
        const [publicKey, privateKey] = keyText.split('\n\n');

        // Encrypt a message
        cy.get('#nav-encrypt').click();
        cy.get('#encrypt-message').type('Hello Cypress');
        cy.get('#encrypt-pubkey').type(publicKey);
        cy.get('#form-encrypt button[type="submit"]').click();
        cy.get('#output-encrypt', { timeout: 60000 })
          .should('not.be.empty')
          .invoke('text')
          .then((encrypted) => {

            // Decrypt the message
            cy.get('#nav-decrypt').click();
            cy.get('#decrypt-message').clear().type(encrypted);
            cy.get('#decrypt-privkey').type(privateKey);
            cy.get('#form-decrypt button[type="submit"]').click();
            cy.get('#output-decrypt', { timeout: 60000 })
              .should('contain', 'Hello Cypress');
          });
      });
  });
});