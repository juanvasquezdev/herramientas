import { formatearDinero } from '../../shared/dinero'
import { CreditoDocumento, MembreteDeMarca } from '../../shared/documento'
import { formatearFecha } from '../../shared/fecha'
import { formatearNumero } from '../../shared/numero'
import type { Perfil } from '../../shared/perfil'
import { porcentajeDeDescuento, precioUnitario, type Totales, totalItem } from './calculo'
import type { Cotizacion } from './cotizacion'
import estilos from './cotizador.module.css'

interface Props {
  perfil: Perfil
  cotizacion: Cotizacion
  totales: Totales
}

/** La cotización como sale en el papel o en el PDF. En pantalla está oculta. */
export function Documento({ perfil, cotizacion, totales }: Props) {
  const { cliente, items } = cotizacion
  const muestraDescuento = items.some((item) => porcentajeDeDescuento(item.descuento) > 0)

  return (
    <article className={items.length >= 16 ? `doc doc-carta ${estilos.compacta}` : 'doc doc-carta'}>
      <MembreteDeMarca
        perfil={perfil}
        admiteTemporada
        tipo="COTIZACIÓN"
        renglones={[
          cotizacion.numero,
          `Fecha: ${formatearFecha(cotizacion.fecha)}`,
          cotizacion.validez && `Válida por ${cotizacion.validez} días`,
        ]}
      />

      <section className="doc-bloque">
        <p className="doc-suave">Cliente</p>
        <p className="doc-fuerte">{cliente.nombre || '—'}</p>
        {cliente.empresa && <p>{cliente.empresa}</p>}
        {cliente.email && <p className="doc-suave">{cliente.email}</p>}
      </section>

      <table className={`doc-tabla ${estilos.tablaDocumento}`}>
        <thead>
          <tr>
            <th scope="col">Descripción</th>
            <th scope="col" className="doc-num">
              Cant.
            </th>
            <th scope="col" className="doc-num">
              Precio
            </th>
            {muestraDescuento && (
              <th scope="col" className="doc-num">
                Desc.
              </th>
            )}
            <th scope="col" className="doc-num">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.descripcion || '—'}</td>
              <td className="doc-num">{item.cantidad || '0'}</td>
              <td className="doc-num">{formatearDinero(precioUnitario(item))}</td>
              {muestraDescuento && (
                <td className="doc-num">
                  {formatearNumero(porcentajeDeDescuento(item.descuento), 12)} %
                </td>
              )}
              <td className="doc-num">{formatearDinero(totalItem(item))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="doc-totales">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatearDinero(totales.subtotal)}</dd>
        </div>
        {totales.descuento > 0 && (
          <div>
            <dt>Descuento</dt>
            <dd>{formatearDinero(-totales.descuento)}</dd>
          </div>
        )}
        <div>
          <dt>Impuesto ({cotizacion.impuesto || '0'} %)</dt>
          <dd>{formatearDinero(totales.impuesto)}</dd>
        </div>
        <div className="doc-gran-total">
          <dt>Total</dt>
          <dd>{formatearDinero(totales.total)}</dd>
        </div>
      </dl>

      {cotizacion.notas && (
        <p className="doc-notas">
          <strong>Notas:</strong> {cotizacion.notas}
        </p>
      )}
      <CreditoDocumento perfil={perfil} admiteTemporada />
    </article>
  )
}
