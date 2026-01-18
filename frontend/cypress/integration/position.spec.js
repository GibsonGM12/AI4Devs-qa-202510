/// <reference types="cypress" />

describe('Position Details Page', () => {
  const baseUrl = 'http://localhost:3010';
  const positionId = 1; // ID de posición para las pruebas
  let positionName = '';
  let interviewFlowData = null;
  let candidatesData = null;

  beforeEach(() => {
    // Interceptar llamadas al API para obtener datos de prueba
    cy.intercept('GET', `${baseUrl}/positions/${positionId}/interviewFlow`, (req) => {
      req.reply({
        statusCode: 200,
        body: {
          interviewFlow: {
            interviewFlow: {
              interviewSteps: [
                { id: 1, name: 'Entrevista Inicial' },
                { id: 2, name: 'Entrevista Técnica' },
                { id: 3, name: 'Entrevista Final' },
                { id: 4, name: 'Oferta' }
              ]
            },
            positionName: 'Desarrollador Full Stack'
          }
        }
      });
    }).as('getInterviewFlow');

    cy.intercept('GET', `${baseUrl}/positions/${positionId}/candidates`, (req) => {
      req.reply({
        statusCode: 200,
        body: [
          {
            candidateId: 1,
            fullName: 'Juan Pérez',
            averageScore: 4,
            applicationId: 101,
            currentInterviewStep: 'Entrevista Inicial'
          },
          {
            candidateId: 2,
            fullName: 'María García',
            averageScore: 5,
            applicationId: 102,
            currentInterviewStep: 'Entrevista Técnica'
          },
          {
            candidateId: 3,
            fullName: 'Carlos López',
            averageScore: 3,
            applicationId: 103,
            currentInterviewStep: 'Entrevista Inicial'
          }
        ]
      });
    }).as('getCandidates');

    // Visitar la página de posición
    cy.visit(`/positions/${positionId}`);
    
    // Esperar a que se carguen los datos
    cy.wait('@getInterviewFlow').then((interception) => {
      positionName = interception.response.body.interviewFlow.positionName;
      interviewFlowData = interception.response.body;
    });
    
    cy.wait('@getCandidates').then((interception) => {
      candidatesData = interception.response.body;
    });
    
    // Esperar a que los candidatos se rendericen en la UI
    cy.get('[data-cy="position-title"]', { timeout: 10000 }).should('be.visible');
    cy.get('[data-cy^="stage-column-"]', { timeout: 10000 }).should('have.length', 4);
    
    // Esperar a que al menos un candidato se renderice (esto asegura que los datos se procesaron)
    cy.get('[data-cy^="candidate-card-"]', { timeout: 10000 }).should('exist');
  });

  context('Carga de la Página de Position', () => {
    it('debe cargar correctamente la página de posición', () => {
      // Verificar que el título de la posición se muestra correctamente
      cy.get('[data-cy="position-title"]')
        .should('be.visible')
        .and('contain', 'Desarrollador Full Stack');
    });

    it('debe mostrar las columnas correspondientes a cada fase del proceso', () => {
      // Verificar que se muestran las columnas de fases
      const expectedStages = ['Entrevista Inicial', 'Entrevista Técnica', 'Entrevista Final', 'Oferta'];
      
      expectedStages.forEach((stageName, index) => {
        cy.get(`[data-cy="stage-header-${index}"]`)
          .should('be.visible')
          .and('contain', stageName);
      });

      // Verificar que existen las columnas
      cy.get('[data-cy^="stage-column-"]').should('have.length', 4);
    });

    it('debe mostrar las tarjetas de candidatos en la columna correcta según su fase actual', () => {
      // Esperar a que los candidatos se rendericen
      cy.get('[data-cy^="candidate-card-"]', { timeout: 10000 }).should('have.length.at.least', 1);
      
      // Verificar que los candidatos están en las columnas correctas
      // Candidato 1 y 3 están en "Entrevista Inicial" (columna 0)
      cy.get('[data-cy="stage-column-0"]', { timeout: 10000 })
        .find('[data-cy^="candidate-card-"]')
        .should('have.length.at.least', 1);

      // Candidato 2 está en "Entrevista Técnica" (columna 1)
      cy.get('[data-cy="stage-column-1"]')
        .find('[data-cy^="candidate-card-"]')
        .should('have.length.at.least', 1);

      // Verificar que los nombres de los candidatos son visibles
      cy.get('[data-cy^="candidate-card-"]').first().within(() => {
        cy.contains('Juan Pérez').should('be.visible');
      });
    });
  });

  context('Cambio de Fase de un Candidato', () => {
    it('debe permitir arrastrar una tarjeta de candidato de una columna a otra y actualizar vía backend', () => {
      // Interceptar la llamada PUT al backend
      cy.intercept('PUT', `${baseUrl}/candidates/*`, (req) => {
        req.reply({
          statusCode: 200,
          body: { success: true }
        });
      }).as('updateCandidate');

      // Obtener el candidato que vamos a mover (primer candidato de la columna 0)
      let candidateName = '';
      
      cy.get('[data-cy="stage-column-0"]')
        .find('[data-cy^="candidate-card-"]')
        .first()
        .then(($card) => {
          candidateName = $card.find('.card-title').text().trim();
        });

      // Realizar drag & drop usando cypress-real-events
      // react-beautiful-dnd funciona mejor con eventos de mouse reales
      cy.get('[data-cy="stage-column-0"]')
        .find('[data-cy^="candidate-card-"]')
        .first()
        .then(($source) => {
          const sourceRect = $source[0].getBoundingClientRect();
          const sourceX = sourceRect.left + sourceRect.width / 2;
          const sourceY = sourceRect.top + sourceRect.height / 2;

          // Obtener coordenadas del destino antes de iniciar el drag
          cy.get('[data-cy="stage-column-1"]')
            .find('.card-body')
            .then(($targetBody) => {
              const targetRect = $targetBody[0].getBoundingClientRect();
              const targetX = targetRect.left + targetRect.width / 2;
              const targetY = targetRect.top + targetRect.height / 2;

              // Presionar el mouse en el elemento fuente
              cy.wrap($source)
                .realMouseDown({ button: 'left', position: 'center' });
              
              cy.wait(200);

              // Mover ligeramente para activar el drag (usando coordenadas absolutas)
              cy.wrap($source)
                .realMouseMove(sourceX, sourceY + 10);
              
              cy.wait(200);

              // Mover hacia el cuerpo de la columna de destino (donde se soltarán los candidatos)
              cy.wrap($targetBody)
                .realMouseMove(targetX, targetY)
                .wait(200)
                .realMouseUp({ button: 'left' });
            });
        });

      // Esperar a que se complete la petición PUT
      cy.wait('@updateCandidate', { timeout: 10000 }).then((interception) => {
        // Verificar que la petición se hizo correctamente
        expect(interception.request.method).to.eq('PUT');
        expect(interception.request.url).to.include('/candidates/');
        
        // Verificar el body de la petición
        const requestBody = interception.request.body;
        expect(requestBody).to.have.property('applicationId');
        expect(requestBody).to.have.property('currentInterviewStep');
        expect(requestBody.currentInterviewStep).to.be.a('number');
      });

      // Esperar a que la UI se actualice después del drag & drop
      cy.wait(1000);
      
      // Verificar que la tarjeta aparece en la nueva columna
      cy.get('[data-cy="stage-column-1"]', { timeout: 10000 })
        .find('[data-cy^="candidate-card-"]')
        .should('exist')
        .and('contain', candidateName);
    });

    it('debe validar el payload completo de la petición PUT', () => {
      cy.intercept('PUT', `${baseUrl}/candidates/*`, (req) => {
        // Validar el payload antes de responder
        expect(req.body).to.have.property('applicationId');
        expect(req.body).to.have.property('currentInterviewStep');
        expect(req.body.applicationId).to.be.a('number');
        expect(req.body.currentInterviewStep).to.be.a('number');
        
        req.reply({
          statusCode: 200,
          body: { success: true }
        });
      }).as('updateCandidateWithValidation');

      // Realizar el drag & drop usando cypress-real-events
      cy.get('[data-cy="stage-column-0"]')
        .find('[data-cy^="candidate-card-"]')
        .first()
        .then(($source) => {
          const sourceRect = $source[0].getBoundingClientRect();
          const sourceX = sourceRect.left + sourceRect.width / 2;
          const sourceY = sourceRect.top + sourceRect.height / 2;

          // Presionar el mouse en el elemento fuente
          cy.wrap($source)
            .realMouseDown({ button: 'left', position: 'center' });
          
          cy.wait(100);

          // Mover ligeramente para activar el drag (usando coordenadas absolutas)
          cy.wrap($source)
            .realMouseMove(sourceX, sourceY + 10);
          
          cy.wait(100);

          // Mover hacia la columna de destino
          cy.get('[data-cy="stage-column-2"]')
            .then(($target) => {
              const targetRect = $target[0].getBoundingClientRect();
              const targetX = targetRect.left + targetRect.width / 2;
              const targetY = targetRect.top + targetRect.height / 2;

              cy.wrap($target)
                .realMouseMove(targetX, targetY)
                .wait(100)
                .realMouseUp({ button: 'left' });
            });
        });

      // Verificar la petición
      cy.wait('@updateCandidateWithValidation').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        expect(interception.response.body).to.have.property('success', true);
      });
    });
  });
});
