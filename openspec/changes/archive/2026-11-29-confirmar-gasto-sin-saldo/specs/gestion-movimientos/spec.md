## MODIFIED Requirements

### Requirement: Registrar movimiento financiero (ingreso o gasto)
El sistema SHALL permitir que el usuario registre un movimiento financiero indicando tipo (ingreso/gasto), monto, categoría, cuenta, fecha y descripción, actualizando el saldo de la cuenta y los indicadores del dashboard.

Un gasto que supera el saldo disponible de la cuenta MUST registrarse si el usuario lo confirma. En cuentas de efectivo, banco y billetera digital, la advertencia "El monto excede el saldo disponible de la cuenta" SHALL mostrarse antes de guardar, junto con el saldo en que quedaría la cuenta, y el gasto solo se guarda si el usuario confirma; si cancela, no se registra nada y puede corregir el formulario. En tarjetas de crédito el gasto se guarda sin preguntar y la advertencia se muestra después del registro.

Origen: HU-08 (ver `docs/historias-de-usuario.md`).

#### Scenario: Registro exitoso de un movimiento financiero
- **GIVEN** el usuario se encuentra en el formulario "Nuevo movimiento" con al menos una categoría y una cuenta previamente registradas
- **WHEN** selecciona el tipo "Gasto", ingresa el monto 150.00, la categoría "Alimentación", la cuenta "Efectivo", la fecha actual y una descripción, y confirma el registro
- **THEN** el sistema guarda el movimiento asociado a su userId, actualiza el saldo de la cuenta seleccionada y muestra una notificación de confirmación

#### Scenario: Actualización automática de indicadores tras registrar un ingreso
- **GIVEN** el usuario ha registrado exitosamente un movimiento de tipo "Ingreso"
- **WHEN** el sistema recalcula los indicadores del dashboard
- **THEN** el balance general, el gráfico de ingresos y el resumen del período correspondiente se actualizan automáticamente sin recargar la página

#### Scenario: Registro rechazado por monto o fecha inválidos
- **GIVEN** el usuario está completando el formulario de nuevo movimiento
- **WHEN** ingresa un monto negativo o igual a cero, o deja la fecha en blanco
- **THEN** el sistema bloquea el envío y muestra los mensajes de validación correspondientes ("El monto debe ser mayor a 0", "La fecha es obligatoria")

#### Scenario: Registro permitido con saldo insuficiente y advertencia
- **GIVEN** el usuario registra un movimiento de tipo "Gasto" cuyo monto supera el saldo disponible en la cuenta seleccionada
- **WHEN** confirma el registro
- **THEN** el sistema permite el registro pero muestra una advertencia "El monto excede el saldo disponible de la cuenta" para que el usuario tome conocimiento, sin bloquear la operación
