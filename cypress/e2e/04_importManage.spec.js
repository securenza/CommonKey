/// <reference types="cypress" />

describe('Import & Manage Keys Flow', () => {
  it('imports a key, searches it, and deletes it', () => {
    // Generate a key pair to import
    cy.visit('/?simulateEntropy=1');
    cy.get('#nav-keygen').click();
    cy.get('#gen-name').type('ImportUser');
    cy.get('#gen-email').type('import@example.com');
    cy.get('#form-keygen button[type="submit"]').click();
    cy.get('#output-keygen', { timeout: 60000 })
      .invoke('text')
      .then((keyText) => {
        const [publicKey] = keyText.split('\n\n');

        // Navigate to Keybox (import)
        cy.get('#nav-import').click();

        // Import public key
        cy.get('#import-key').type(publicKey);
        cy.get('#form-import button[type="submit"]').click();
        cy.get('.toast').should('contain', 'import completed successfully');

        // Search for the imported key
        cy.get('#key-search').type('public');
        cy.get('#key-list').should('contain', 'Public Key');

        // Delete the key
        cy.get('.key-item .danger').click();
        cy.on('window:confirm', () => true);
        cy.get('.toast').should('contain', 'Key deleted');
        cy.get('#key-list').should('not.contain', 'Public Key');
      });
  });
});