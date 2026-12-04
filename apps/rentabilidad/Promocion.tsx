import { CampoDescuento } from '../../shared/CampoDescuento'
import { formatearDinero } from '../../shared/dinero'
import { formatearNumero } from '../../shared/numero'
import { Aviso, Boton, Indicador, Indicadores } from '../../shared/ui'
import type { Resultado } from './calculo'
import { describirUnidades, MAX_DESCUENTO_PROMOCION } from './modelo'
import estilos from './rentabilidad.module.css'

interface Props {
  resultado: Resultado
  descuento: string
  alCambiar: (descuento: string) => void
}

export function Promocion({ resultado, descuento, alCambiar }: Props) {
  const { promocion } = resultado
  return (
    <details className={`ui-tarjeta ${estilos.promocion}`}>
      <summary>
        <span>Promoción</span>
      </summary>
      <div className={estilos.descuentoPromocion}>
        <CampoDescuento
          etiqueta="Descuento de la promoción (%)"
          valor={descuento}
          maximo={MAX_DESCUENTO_PROMOCION}
          alCambiar={alCambiar}
        />
        <div className={estilos.atajos}>
          <Boton onClick={() => alCambiar('50')}>2 x 1</Boton>
          <Boton onClick={() => alCambiar('33,33')}>3 x 2</Boton>
        </div>
      </div>
      <p className={estilos.ayuda}>Los atajos usan el descuento equivalente por unidad.</p>
      {promocion && (
        <div aria-live="polite">
          <Indicadores className={estilos.indicadores}>
            <Indicador
              etiqueta="Precio en promoción"
              valor={formatearDinero(promocion.precio)}
              detalle={`Precio normal: ${formatearDinero(resultado.precio)}`}
            />
            <Indicador
              etiqueta="Ganancia por unidad en promoción"
              valor={formatearDinero(promocion.gananciaPorUnidad)}
              detalle={`Ganancia normal: ${formatearDinero(resultado.gananciaPorUnidad)}`}
              tono={promocion.gananciaPorUnidad < 0 ? 'mal' : 'neutro'}
            />
            <Indicador
              etiqueta="Margen en promoción"
              valor={`${formatearNumero(promocion.margen, 1)} %`}
              detalle={`Margen normal: ${formatearNumero(resultado.margen, 1)} %`}
              tono={promocion.margen < 0 ? 'mal' : 'neutro'}
            />
            {promocion.gananciaMensual !== null && (
              <Indicador
                etiqueta="Ganancia al mes con las mismas unidades"
                valor={formatearDinero(promocion.gananciaMensual)}
                detalle={`Ganancia normal: ${formatearDinero(resultado.gananciaMensual)}`}
                tono={promocion.gananciaMensual < 0 ? 'mal' : 'neutro'}
              />
            )}
            {promocion.unidadesParaIgualar !== null && promocion.aumentoUnidades !== null && (
              <Indicador
                etiqueta="Unidades al mes para ganar lo mismo"
                valor={describirUnidades(promocion.unidadesParaIgualar)}
                detalle={`${formatearNumero(promocion.aumentoUnidades)} % más que hoy`}
              />
            )}
          </Indicadores>
          {promocion.contribucion <= 0 && (
            <Aviso tono="error">Con esta promoción pierdes plata en cada venta</Aviso>
          )}
        </div>
      )}
    </details>
  )
}
