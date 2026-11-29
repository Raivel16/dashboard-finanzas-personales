## Why

Hoy un gasto mayor que el saldo de la cuenta se guarda de inmediato y el aviso "El monto excede el saldo disponible de la cuenta" aparece después de guardarlo. En una tarjeta de crédito eso es normal (el gasto se vuelve deuda), pero en efectivo, una cuenta bancaria o una billetera digital casi siempre es un error de captura (un cero de más, otra cuenta) y deja un saldo negativo que no existe en la realidad. La persona solo se entera cuando el movimiento ya está registrado.

## What Changes

- En cuentas de efectivo, banco y billetera digital, al registrar o editar un gasto que deja la cuenta en negativo, el cliente muestra **antes de guardar** una confirmación con la advertencia "El monto excede el saldo disponible de la cuenta" y el saldo en que quedaría la cuenta.
  - Si la persona confirma, el gasto se guarda (la operación no se bloquea) y no se repite el aviso.
  - Si cancela, no se llama a la API y el formulario sigue abierto para corregir el monto o la cuenta.
- En tarjetas de crédito no se pregunta nada: el gasto se guarda y el aviso se muestra después, como hasta ahora.
- La API no cambia: sigue aceptando el gasto y devolviendo `meta.advertencias`.
- HU-08 no se reescribe (es una historia original del equipo); su escenario 4 se sigue cumpliendo: el registro se permite y la advertencia se muestra. Debajo del escenario se agrega una "Nota de implementación" con este comportamiento, en `docs/historias-de-usuario.md` y en el `.docx`.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `gestion-movimientos`: el requisito "Registrar movimiento financiero" precisa cuándo y cómo se muestra la advertencia de saldo insuficiente según el tipo de cuenta.

## Impact

- Cliente: `client/src/movimientos/hooks/useFormularioMovimiento.js` (confirmación previa), `client/src/shared/preferencias/textos.en.js` (textos en inglés).
- Pruebas: `client/tests/movimientos.test.jsx` (escenario 4 de HU-08) y `docs/cobertura-escenarios.md` regenerado.
- Sin cambios en el servidor, en la base de datos ni en el contrato de la API.
