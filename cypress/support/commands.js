/// <reference types="cypress" />

 // Add custom Cypress commands here
 Cypress.Commands.add('paste', { prevSubject: 'element' }, (subject, text) => {
   cy.wrap(subject).invoke('val', text).trigger('input');
 });