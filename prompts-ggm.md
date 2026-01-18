### Prompt 0 ###

IA: ChatGPT
Tecnica: Metaprompt

Ayudame a hacer un prompt para Cursor, en el cual complete la siguiente tarea:

En este ejercicio, tu misión es aplicar los conocimientos adquiridos de Cypress para probar la interfaz "position" que has creado anteriormente. Vamos a asegurarnos de que la interfaz funciona correctamente mediante pruebas End-to-End (E2E).


** Crear Pruebas E2E para la Interfaz "position":

Debes crear pruebas E2E para verificar los siguientes escenarios:

1. Carga de la Página de Position:

Verifica que el título de la posición se muestra correctamente.

Verifica que se muestran las columnas correspondientes a cada fase del proceso de contratación.

Verifica que las tarjetas de los candidatos se muestran en la columna correcta según su fase actual.

2. Cambio de Fase de un Candidato:

Simula el arrastre de una tarjeta de candidato de una columna a otra.

Verifica que la tarjeta del candidato se mueve a la nueva columna.

Verifica que la fase del candidato se actualiza correctamente en el backend mediante el endpoint PUT /candidate/:id.


** Crear Pruebas E2E:

Crea un archivo de prueba position.spec.js en la carpeta /cypress/integration.

Escribe pruebas E2E para verificar la carga de la página y el cambio de fase de un candidato.

Todo esto ser hará sobre el proyecto en la carpeta frontend.

Si tienes dudas sobre lo solicitado puedes preguntarme.


### Prompt 1 ###
IA: Cursor

Eres un asistente experto en Cypress E2E y en Cursor (IDE). Tu tarea es implementar pruebas End-to-End para la interfaz **"position"** dentro del proyecto ubicado en la carpeta **/frontend**.

## Objetivo
Crear el archivo **/frontend/cypress/integration/position.spec.js** con pruebas E2E que verifiquen:
1) Carga correcta de la página de Position
2) Cambio de fase de un candidato mediante drag & drop y verificación de actualización vía backend (PUT /candidate/:id)

---

## Instrucciones de trabajo (OBLIGATORIAS)
1. Trabaja SOLO dentro del proyecto en **/frontend**.
2. Antes de escribir pruebas, inspecciona el código para identificar:
   - La ruta/URL de la pantalla "position"
   - Selectores confiables (data-cy, data-testid, ids, clases) para:
     - título de la posición
     - columnas por fase
     - tarjetas de candidatos
   - Cómo se renderizan las fases y el nombre de cada columna
   - Cómo se hace la petición PUT /candidate/:id (fetch/axios, baseUrl, intercepts posibles)
3. Si no existen selectores estables, agrega atributos **data-cy** mínimos en la UI para hacer las pruebas robustas (sin romper estilos ni funcionalidad).
4. Evita selectores frágiles (clases generadas, texto excesivamente variable). Prioriza data-cy.
5. Usa **cy.intercept()** para observar y validar la llamada **PUT /candidate/:id**.
6. Considera que el drag & drop puede requerir:
   - plugin (ej: @4tw/cypress-drag-drop) si el proyecto ya lo usa, o
   - implementación nativa con trigger('dragstart') / trigger('drop') / DataTransfer.
   Investiga qué librería de drag & drop se usa en la UI (react-beautiful-dnd, dnd-kit, HTML5, etc.) y elige la estrategia compatible.
7. Las pruebas deben ser determinísticas:
   - Si dependes de datos del backend, usa intercepts con fixtures o stubs cuando sea necesario
   - O si el proyecto ya tiene entorno estable, prueba con datos reales pero asegurando precondiciones.
8. Al final, deja el archivo **position.spec.js** funcionando y con buena estructura.

---

## Escenarios a cubrir

### 1) Carga de la Página de Position
Escribe una suite que:
- Visite la página de "position"
- Verifique que el **título de la posición** se muestra correctamente
- Verifique que se muestran las **columnas correspondientes a cada fase** del proceso
- Verifique que las **tarjetas de candidatos** se muestran en la columna correcta según su fase actual

### 2) Cambio de Fase de un Candidato
Escribe una prueba que:
- Simule el **arrastre** de una tarjeta de candidato de una columna a otra
- Verifique que la tarjeta aparece en la **nueva columna**
- Intercepte y valide que se ejecuta el request:
  - Método: PUT
  - URL: /candidate/:id (considerar baseUrl)
  - Body o payload incluye el cambio de fase (campo esperado)
- (Si aplica) valida la respuesta y que UI refleja el cambio.

---

## Requisitos de Entrega
- Crear el archivo: **/frontend/cypress/integration/position.spec.js**
- Incluir:
  - describe() y context() claros
  - beforeEach() para navegación/setup
  - intercepts bien nombrados (alias)
  - asserts robustos
- Si agregas data-cy, especifica exactamente qué archivos tocaste y qué atributos agregaste.

---

## Output esperado
1. Código completo de **position.spec.js**
2. (Si aplica) cambios mínimos en componentes para data-cy
3. Explicación breve de cómo correr las pruebas (comando exacto) y cualquier dependencia extra si fue necesaria.

---

## Si tienes dudas (IMPORTANTE)
Puedes preguntarme si hay alguna duda



### Fix de errores ###
Todos los errores los arregle mediante capturas de pantalla de cypress, y a la brevedad los corrigio.
