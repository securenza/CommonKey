/// <reference types="cypress" />

describe('Import & Manage Keys Flow', () => {
  it('imports a key, searches it, and deletes it', () => {
    // Generate a key pair to import
    cy.visit('/?disableEntropy=1');
    cy.clearLocalStorage();
    cy.get('#nav-keygen').click();
    cy.get('#gen-name').type('ImportUser');
    cy.get('#gen-email').type('import@example.com');
    cy.get('#form-keygen button[type="submit"]').click();
    cy.get('#output-keygen', { timeout: 6000 })
      .should('not.be.empty')
      .invoke('text')
      .then((keyText) => {
              const publicKey = keyText.match(/-----BEGIN PGP PUBLIC KEY BLOCK-----[\s\S]*?-----END PGP PUBLIC KEY BLOCK-----/)[0];

        // Navigate to Keybox (import)
        cy.get('#nav-import').click();

        // Import public key
        cy.get('#import-key').paste(publicKey);
        cy.window().its('openpgp').then((ogp) => {
          cy.stub(ogp, 'readKey').resolves({ keyPacket: { tag: 6 } });
        });
        cy.get('#form-import button[type="submit"]').click();
        cy.contains('.toast', 'import completed successfully', { timeout: 6000 });

        // Search for the imported key
        cy.get('#key-search').type('public');
        cy.get('#key-list').should('contain', 'Public Key');

        // Delete the key
        cy.on('window:confirm', () => true);
        cy.get('.key-item .danger').click();
        cy.contains('.toast', 'Key deleted', { timeout: 6000 });
        cy.get('#key-list').should('not.contain', 'Public Key');
      });
  });
});