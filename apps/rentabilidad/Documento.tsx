import { formatearDinero } from '../../shared/dinero'
import { CreditoDocumento, MembreteDeMarca } from '../../shared/documento'
import { formatearFecha, hoyISO } from '../../shared/fecha'
import { aPositivo, formatearNumero } from '../../shared/numero'
import type { Perfil } from '../../shared/perfil'
import type { Resultado } from './calculo'
import { type Analisis, type Costo, describirUnidades } from './modelo'

interface Props {
  perfil: Perfil
  analisis: Analisis
  resultado: Resultado
}

export function Documento({ perfil, analisis, resultado }: Props) {
  const { promocion } = resultado
  return (
    <article className="doc doc-carta">
      <MembreteDeMarca
        perfil={perfil}
        admiteTemporada
        tipo="Precio y rentabilidad"
        renglones={[formatearFecha(hoyISO()), analisis.producto]}
      />

      <h2 className="doc-seccion">Datos de entrada</h2>
      <p>Unidades al mes: {formatearNumero(aPositivo(analisis.unidades))}</p>
      <p>Comisión por venta: {formatearNumero(aPositivo(analisis.comision))} %</p>
      {analisis.modo === 'margen' ? (
        <p>Margen buscado: {formatearNumero(aPositivo(analisis.margen))} %</p>
      ) : (
        <p>Precio ingresado: {formatearDinero(aPositivo(analisis.precio))}</p>
      )}
      <table className="doc-tabla">
        <thead>
          <tr>
            <th scope="col">Costo</th>
            <th scope="col">Tipo</th>
            <th scope="col" className="doc-num">
              Valor
            </th>
          </tr>
        </thead>
        <tbody>
          <Costos costos={analisis.variables} tipo="Por unidad" />
          <Costos costos={analisis.fijos} tipo="Fijo al mes" />
        </tbody>
      </table>

      <h2 className="doc-seccion">Resultado</h2>
      <dl className="doc-totales">
        <div>
          <dt>{analisis.modo === 'margen' ? 'Precio sugerido' : 'Precio de venta'}</dt>
          <dd>{resultado.margenImposible ? 'No se alcanza' : formatearDinero(resultado.precio)}</dd>
        </div>
        <div>
          <dt>Margen</dt>
          <dd>{resultado.margenImposible ? '—' : `${formatearNumero(resultado.margen, 1)} %`}</dd>
        </div>
        <div>
          <dt>Punto de equilibrio</dt>
          <dd>
            {resultado.equilibrioUnidades === null || resultado.margenImposible
              ? 'No se alcanza'
              : describirUnidades(resultado.equilibrioUnidades)}
          </dd>
        </div>
      </dl>
      {resultado.fijosSinRepartir && (
        <p>Sin unidades al mes, los costos fijos quedan sin repartir.</p>
      )}
      {promocion && promocion.descuento > 0 && (
        <>
          <h2 className="doc-seccion">Promoción</h2>
          <dl className="doc-totales">
            <div>
              <dt>Descuento</dt>
              <dd>{formatearNumero(promocion.descuento, 12)} %</dd>
            </div>
            <div>
              <dt>Precio en promoción</dt>
              <dd>{formatearDinero(promocion.precio)}</dd>
            </div>
            <div>
              <dt>Margen en promoción</dt>
              <dd>{formatearNumero(promocion.margen, 1)} %</dd>
            </div>
            {promocion.unidadesParaIgualar !== null && (
              <div>
                <dt>Para ganar lo mismo</dt>
                <dd>{describirUnidades(promocion.unidadesParaIgualar)} al mes</dd>
              </div>
            )}
          </dl>
          {promocion.contribucion <= 0 && <p>Con esta promoción pierdes plata en cada venta.</p>}
        </>
      )}
      <CreditoDocumento perfil={perfil} admiteTemporada />
    </article>
  )
}

function Costos({ costos, tipo }: { costos: Costo[]; tipo: string }) {
  return costos.map((costo) => (
    <tr key={costo.id}>
      <td>{costo.nombre || '—'}</td>
      <td>{tipo}</td>
      <td className="doc-num">{formatearDinero(aPositivo(costo.monto))}</td>
    </tr>
  ))
}
