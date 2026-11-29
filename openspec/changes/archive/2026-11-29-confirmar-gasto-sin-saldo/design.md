## Context

El servidor ya calcula el saldo disponible (en una edición, sin el efecto previo del movimiento) y devuelve `meta.advertencias` cuando un gasto lo supera, sin bloquearlo (diseño de `implementar-movimientos`, decisión 5). El cliente mostraba ese aviso solo después de guardar. La lista de cuentas que usa el formulario trae `tipo` y `saldoActual`, y se vuelve a pedir después de cada registro.

## Goals / Non-Goals

**Goals:** avisar antes de guardar en las cuentas donde un saldo negativo casi siempre es un error, sin bloquear el registro.

**Non-Goals:** cambiar la API, rechazar gastos, modelar la línea de crédito de las tarjetas.

## Decisions

### 1. La confirmación vive en el cliente

El hook del formulario calcula, con la lista de cuentas que ya tiene, en cuánto quedaría la cuenta: `saldoActual − monto`, y en una edición sobre la misma cuenta suma antes el efecto anterior del movimiento (igual que el servidor). Los montos se comparan en céntimos enteros para evitar errores de coma flotante. Si el resultado es negativo y la cuenta no es `tarjeta_credito`, pide confirmación con SweetAlert2 (`confirmar` de `shared/utils/notificaciones.js`).

*Alternativa descartada:* una ruta de "simulación" en la API o un parámetro `confirmado`. Añade contrato y pruebas de servidor para algo que es una ayuda de captura; el servidor sigue siendo la fuente de verdad y devuelve la advertencia de todos modos.

### 2. Sin aviso duplicado

Si la persona ya confirmó, la advertencia de saldo insuficiente que devuelve la API se quita de las que se muestran después de guardar. Si el cliente no la detectó (por ejemplo, el saldo cambió en otra pestaña), la advertencia de la API se sigue mostrando.

### 3. Tarjeta de crédito sin cambios

En una tarjeta, gastar más que el saldo es la forma normal de generar deuda; preguntar en cada gasto sería ruido. Se mantiene el aviso posterior que pide el escenario 4 de HU-08.

## Risks / Trade-offs

- [El saldo del cliente puede estar desactualizado] → el servidor recalcula y devuelve la advertencia igualmente; nunca se pierde el aviso.
