import { formatearDinero, formatearDineroCorto } from '../../shared/dinero'
import { CreditoDocumento, MembreteDeMarca } from '../../shared/documento'
import { formatearFecha, hoyISO } from '../../shared/fecha'
import { formatearNumero } from '../../shared/numero'
import type { Perfil } from '../../shared/perfil'
import { formatearProporcion, type ResultadoDiagnostico } from './calculo'
import estilos from './diagnostico.module.css'
import { CAMPOS, CLAVES_CAMPOS, type DatosDiagnostico, leerEntrada } from './modelo'
import { AVISO_ESTIMACION, TITULO_DIAGNOSTICO } from './textos'

interface Props {
  datos: DatosDiagnostico
  resultado: ResultadoDiagnostico
  perfil: Perfil
}

export function Documento({ datos, resultado, perfil }: Props) {
  return (
    <article className={`doc doc-carta ${estilos.papel}`}>
      <MembreteDeMarca
        perfil={perfil}
        tipo={TITULO_DIAGNOSTICO}
        renglones={[`Fecha: ${formatearFecha(hoyISO())}`]}
      />
      <div className={estilos.papelColumnas}>
        <section>
          <h2 className="doc-seccion">Entradas</h2>
          <table className="doc-tabla">
            <tbody>
              {CLAVES_CAMPOS.map((campo) => {
                const { tipo, etiqueta } = CAMPOS[campo]
                const texto = datos.entradas[campo]
                const valor = leerEntrada(campo, texto)
                return (
                  <tr key={campo}>
                    <th scope="row">{etiqueta}</th>
                    <td className="doc-num">
                      {valor === null || !texto.trim() ? '—' : formatearEntrada(tipo, valor)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>
        <section>
          <h2 className="doc-seccion">Fugas al mes</h2>
          <table className="doc-tabla">
            <tbody>
              {resultado.fugas.map(({ id, nombre, monto }) => (
                <tr key={id}>
                  <th scope="row">{nombre}</th>
                  <td className="doc-num">{formatearDineroCorto(monto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="doc-totales">
            <div>
              <dt>Pérdida estimada al mes</dt>
              <dd>{formatearDineroCorto(resultado.mensual)}</dd>
            </div>
            <div>
              <dt>Pérdida estimada al año</dt>
              <dd>{formatearDineroCorto(resultado.anual)}</dd>
            </div>
            {resultado.porcentajeVentas !== null && (
              <div>
                <dt>De tus ventas del mes</dt>
                <dd>{formatearProporcion(resultado.porcentajeVentas)}</dd>
              </div>
            )}
          </dl>
        </section>
      </div>
      <h2 className="doc-seccion">Escenario que escoges tú</h2>
      <p>Si reduces estas pérdidas en un {datos.reduccion} %</p>
      <dl className="doc-totales">
        <div>
          <dt>Quedaría al mes</dt>
          <dd>{formatearDineroCorto(resultado.escenarioMensual)}</dd>
        </div>
        <div>
          <dt>Quedaría al año</dt>
          <dd>{formatearDineroCorto(resultado.escenarioAnual)}</dd>
        </div>
      </dl>
      <p className="doc-notas">{AVISO_ESTIMACION}</p>
      <CreditoDocumento perfil={perfil} />
    </article>
  )
}

function formatearEntrada(tipo: 'pesos' | 'porcentaje' | 'dias' | 'horas', valor: bigint) {
  if (tipo === 'porcentaje') return formatearProporcion(valor)
  const cantidad = Number(valor) / 100
  return tipo === 'pesos' ? formatearDinero(cantidad) : formatearNumero(cantidad)
}
