## 1. Cliente

- [x] 1.1 En `useFormularioMovimiento`, calcular el saldo en que quedaría la cuenta (en céntimos, descontando el efecto previo al editar sobre la misma cuenta) y, si es negativo en una cuenta que no es tarjeta de crédito, pedir confirmación antes de llamar a la API; al cancelar no se envía nada
- [x] 1.2 Tras confirmar, no repetir la advertencia de saldo insuficiente que devuelve la API
- [x] 1.3 Añadir los textos nuevos al diccionario inglés (`textos.en.js`)

## 2. Pruebas y documentación

- [x] 2.1 Verificar "Registro permitido con saldo insuficiente": en efectivo se pide confirmación con la advertencia y el saldo resultante; al confirmar se registra sin aviso repetido; al cancelar no se llama a la API; en tarjeta de crédito se registra sin preguntar y se avisa después
- [x] 2.2 Regenerar `docs/cobertura-escenarios.md` con `npm run cobertura`
