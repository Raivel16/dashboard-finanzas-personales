import { useState } from 'react';
import { MENSAJES, TIPOS_CUENTA, TIPOS_MOVIMIENTO, crearEsquemaMovimiento, fechaHoy } from '@finanzas/shared';
import { useFormulario } from '../../shared/hooks/useFormulario.js';
import { erroresPorCampo } from '../../shared/utils/erroresApi.js';
import { formatearSaldo } from '../../shared/utils/formato.js';
import { confirmar } from '../../shared/utils/notificaciones.js';
import { traducir } from '../../shared/preferencias/traducir.js';
import { actualizarMovimiento, crearMovimiento } from '../services/movimientos.service.js';

const MENSAJE_CATEGORIA = {
  [TIPOS_MOVIMIENTO.INGRESO]: MENSAJES.movimiento.categoriaIngreso,
  [TIPOS_MOVIMIENTO.GASTO]: MENSAJES.movimiento.categoriaGasto,
};

const centimos = (monto) => Math.round(Number(monto) * 100);
const efectoEnCentimos = (tipo, monto) => (tipo === TIPOS_MOVIMIENTO.INGRESO ? 1 : -1) * centimos(monto);

/**
 * Saldo (en céntimos) en que quedaría la cuenta tras un gasto, o null si no aplica.
 * Al editar sobre la misma cuenta se descuenta primero el efecto que el movimiento ya tenía, como hace el servidor.
 */
function saldoTrasGasto(datos, cuenta, anterior) {
  if (datos.tipo !== TIPOS_MOVIMIENTO.GASTO || !cuenta) return null;
  let disponible = centimos(cuenta.saldoActual);
  if (anterior?.cuentaId === cuenta.id) disponible -= efectoEnCentimos(anterior.tipo, anterior.monto);
  return disponible - centimos(datos.monto);
}

/**
 * En efectivo, banco o billetera digital un saldo negativo casi siempre es un error de captura: se avisa antes de
 * guardar (HU-08, escenario 4). En una tarjeta de crédito el gasto se vuelve deuda y se guarda sin preguntar.
 * @returns {Promise<boolean|null>} true si confirmó, false si canceló, null si no hizo falta preguntar.
 */
async function confirmarSaldoInsuficiente(datos, cuenta, anterior) {
  const saldo = saldoTrasGasto(datos, cuenta, anterior);
  if (saldo === null || saldo >= 0 || cuenta.tipo === TIPOS_CUENTA.TARJETA_CREDITO) return null;
  return confirmar({
    titulo: 'Saldo insuficiente',
    texto: traducir('{aviso}. La cuenta "{cuenta}" quedaría en {saldo}. ¿Registrar el gasto de todos modos?', {
      aviso: traducir(MENSAJES.movimiento.saldoInsuficiente),
      cuenta: cuenta.nombre,
      saldo: formatearSaldo(saldo / 100, cuenta.moneda),
    }),
    confirmar: 'Registrar de todos modos',
    cancelar: 'Revisar',
  });
}

/**
 * Formulario de registrar o editar un movimiento con las reglas de shared (los mismos mensajes que el servidor).
 * @param {{ panel: object, cuentas: object[], categorias: object[], alGuardar: Function }} opciones
 */
export function useFormularioMovimiento({ panel, cuentas, categorias, alGuardar }) {
  const editando = panel.modo === 'editar';
  const hoy = fechaHoy();
  const [errorGeneral, setErrorGeneral] = useState('');

  const formulario = useFormulario({
    esquema: crearEsquemaMovimiento({ hoy }),
    valoresIniciales: editando
      ? {
          tipo: panel.movimiento.tipo,
          monto: panel.movimiento.monto,
          categoriaId: panel.movimiento.categoriaId,
          cuentaId: panel.movimiento.cuentaId,
          fecha: panel.movimiento.fecha,
          descripcion: panel.movimiento.descripcion,
        }
      : {
          tipo: TIPOS_MOVIMIENTO.GASTO,
          monto: '',
          categoriaId: '',
          cuentaId: cuentas.length === 1 ? cuentas[0].id : '',
          fecha: hoy,
          descripcion: '',
        },
    alEnviar: async (datos) => {
      setErrorGeneral('');
      const cuenta = cuentas.find((c) => c.id === datos.cuentaId);
      const confirmado = await confirmarSaldoInsuficiente(datos, cuenta, editando ? panel.movimiento : null);
      if (confirmado === false) return; // sin confirmar no se llama a la API y el formulario sigue abierto
      try {
        const { data, meta } = editando
          ? await actualizarMovimiento(panel.movimiento.id, datos)
          : await crearMovimiento(datos);
        // Si ya confirmó con la advertencia a la vista, no se repite después de guardar.
        const advertencias = (meta?.advertencias ?? []).filter(
          (a) => !(confirmado && a === MENSAJES.movimiento.saldoInsuficiente),
        );
        alGuardar({ movimiento: data, editado: editando, advertencias, alertas: meta?.alertas ?? [] });
      } catch (error) {
        const porCampo = erroresPorCampo(error);
        if (porCampo) formulario.fijarErrores(porCampo);
        else setErrorGeneral(error.message);
      }
    },
  });

  /** Al cambiar el tipo, una categoría del otro tipo se quita y se avisa (HU-27). */
  const cambiarTipo = (evento) => {
    const tipo = evento.target.value;
    const categoria = categorias.find((c) => c.id === formulario.valores.categoriaId);
    formulario.propsCampo('tipo').alCambiar(evento);
    if (categoria && categoria.tipo !== tipo) {
      formulario.cambiar('categoriaId', '');
      formulario.fijarErrores({ categoriaId: MENSAJE_CATEGORIA[tipo] });
    }
  };

  return {
    formulario,
    errorGeneral,
    editando,
    hoy,
    cambiarTipo,
    categoriasDelTipo: categorias.filter((c) => c.tipo === formulario.valores.tipo),
    cuentas,
  };
}
