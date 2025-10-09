/// <reference types="cypress" />

describe('Sign & Verify Flow', () => {
  it('signs a message and then verifies the signature', () => {
    cy.visit('/?simulateEntropy=1');
    cy.get('#nav-keygen').click();
    // Generate a key pair
    cy.get('#gen-name').type('Signer User');
    cy.get('#gen-email').type('signer@example.com');
    cy.get('#form-keygen button[type="submit"]').click();
    cy.get('#output-keygen', { timeout: 60000 })
      .should('not.be.empty')
      .invoke('text')
      .then((keyText) => {
        const [publicKey, privateKey] = keyText.split('\n\n');

        // Sign a message
        cy.get('#nav-sign').click();
        cy.get('#sign-message').type('Message to Sign');
        cy.get('#sign-privkey').type(privateKey);
        cy.get('#form-sign button[type="submit"]').click();
        cy.get('#output-sign', { timeout: 60000 })
          .should('not.be.empty')
          .invoke('text')
          .then((signature) => {

            // Verify the signature
            cy.get('#nav-verify').click();
            cy.get('#verify-message').clear().type('Message to Sign\n' + signature);
            cy.get('#verify-pubkey').type(publicKey);
            cy.get('#form-verify button[type="submit"]').click();
            cy.get('#output-verify', { timeout: 60000 })
              .should('contain', 'Signature is valid');
          });
      });
  });
});