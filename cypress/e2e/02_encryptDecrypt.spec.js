/// <reference types="cypress" />

describe('Encryption & Decryption Flow', () => {
  it('encrypts and then decrypts a message end-to-end', () => {
    // Generate a key pair first
    cy.visit('/?disableEntropy=1');
    cy.get('#nav-keygen').click();
    cy.get('#gen-name').type('E2E User');
    cy.get('#gen-email').type('e2e@example.com');
    cy.get('#form-keygen button[type="submit"]').click();
    cy.get('#output-keygen', { timeout: 6000 })
      .should('not.be.empty')
      .invoke('text')
      .then((keyText) => {
        const match = keyText.match(/-----END PGP PUBLIC KEY BLOCK-----[\r\n]+/);
        const publicKey = match
          ? keyText.slice(0, match.index + match[0].length).trim()
          : keyText.trim();
        const privateKey = match
          ? keyText.slice(match.index + match[0].length).trim()
          : '';

        // Encrypt a message
        cy.get('#nav-encrypt').click();
        cy.get('#encrypt-message').type('Hello Cypress');
        cy.get('#encrypt-pubkey').paste(publicKey);
        cy.get('#form-encrypt button[type="submit"]').click();
        cy.get('#output-encrypt', { timeout: 60000 })
          .should('not.have.text', '')
          .invoke('text')
          .then((encrypted) => {

            // Decrypt the message
            cy.get('#nav-decrypt').click();
            cy.get('#decrypt-message').clear().paste(encrypted);
            cy.get('#decrypt-privkey').paste(privateKey);
            cy.get('#form-decrypt button[type="submit"]').click();
            cy.get('#output-decrypt', { timeout: 60000 })
              .should('contain', 'Hello Cypress');
          });
      });
  });
});