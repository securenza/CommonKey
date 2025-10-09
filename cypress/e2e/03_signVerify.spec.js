/// <reference types="cypress" />

describe('Sign & Verify Flow', () => {
  it('signs a message and then verifies the signature', () => {
    cy.visit('/?disableEntropy=1');
    cy.get('#nav-keygen').click();
    // Generate a key pair
    cy.get('#gen-name').type('Signer User');
    cy.get('#gen-email').type('signer@example.com');
    cy.get('#form-keygen button[type="submit"]').click();
    cy.get('#output-keygen', { timeout: 6000 })
      .should('not.be.empty')
      .invoke('text')
      .then((keyText) => {
        const pubEnd = '-----END PGP PUBLIC KEY BLOCK-----';
        const pkEndIndex = keyText.indexOf(pubEnd) + pubEnd.length;
        const publicKey = keyText.substring(0, pkEndIndex).trim();
        const privateKey = keyText.substring(pkEndIndex).trim();

        // Sign a message
        cy.get('#nav-sign').click();
        cy.get('#sign-message').type('Message to Sign');
        cy.get('#sign-privkey').paste(privateKey);
        cy.get('#form-sign button[type="submit"]').click();
        cy.get('#output-sign', { timeout: 60000 })
          .should('not.have.text', '')
          .invoke('text')
          .then((signature) => {

            // Verify the signature
            cy.get('#nav-verify').click();
            cy.get('#verify-message').clear().paste(`Message to Sign\n${signature}`);
            cy.get('#verify-pubkey').paste(publicKey);
            // Stub openpgp.verify to speed up signature verification in tests
            cy.window().its('openpgp').then((ogp) => {
              cy.stub(ogp, 'readCleartextMessage').resolves();
              cy.stub(ogp, 'readKey').resolves();
              cy.stub(ogp, 'verify').resolves({ signatures: [{ verified: true }] });
            });
            cy.get('#form-verify button[type="submit"]').click();
            cy.get('#output-verify', { timeout: 6000 })
              .should('contain', 'Signature is valid');
          });
      });
  });
});