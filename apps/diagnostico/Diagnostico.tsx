import { Printer, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { formatearDineroCorto } from '../../shared/dinero'
import { Barras } from '../../shared/graficos'
import { imprimirConTitulo } from '../../shared/imprimir'
import { TarjetaPerfil } from '../../shared/TarjetaPerfil'
import { Boton, Campo, Encabezado, Indicador, Indicadores, Pagina, Tarjeta } from '../../shared/ui'
import { useGuardadoLocal } from '../../shared/useGuardadoLocal'
import { usePerfil } from '../../shared/usePerfil'
import { calcularDiagnostico, formatearProporcion, type ResultadoDiagnostico } from './calculo'
import { Documento } from './Documento'
import estilos from './diagnostico.module.css'
import {
  CAMPOS,
  type CampoDiagnostico,
  CLAVE_DIAGNOSTICO,
  CLAVES_CAMPOS,
  diagnosticoInicial,
  type Entradas,
  esDiagnostico,
  esReduccion,
  leerEntrada,
} from './modelo'
import { AVISO_DATOS, AVISO_ESTIMACION, TITULO_DIAGNOSTICO, URL_DEMO_RETAIL_LITE } from './textos'

const MENSAJES = {
  pesos: 'Escribe un valor entre 0 y 999.999.999.999 pesos.',
  porcentaje: 'Escribe un porcentaje entre 0 y 100.',
  dias: 'Escribe un número entero entre 0 y 31.',
  horas: 'Escribe las horas con hasta 12 dígitos y dos decimales.',
}

export default function Diagnostico() {
  const [datos, setDatos] = useGuardadoLocal(CLAVE_DIAGNOSTICO, diagnosticoInicial, esDiagnostico)
  const [borradores, setBorradores] = useState<Partial<Entradas>>({})
  const marca = usePerfil()
  const formulario = { ...datos, entradas: { ...datos.entradas, ...borradores } }
  const resultado = calcularDiagnostico(formulario)
  const hayErrores = Object.keys(borradores).length > 0

  function cambiar(campo: CampoDiagnostico, valor: string) {
    if (leerEntrada(campo, valor) === null) {
      setBorradores((anteriores) => ({ ...anteriores, [campo]: valor }))
      return
    }
    setBorradores(({ [campo]: _corregido, ...otros }) => otros)
    setDatos((anteriores) => ({
      ...anteriores,
      entradas: { ...anteriores.entradas, [campo]: valor },
    }))
  }

  function cambiarReduccion(reduccion: number) {
    if (esReduccion(reduccion)) setDatos((anteriores) => ({ ...anteriores, reduccion }))
  }

  function empezar() {
    if (window.confirm('Se borran las cifras de este diagnóstico. ¿Empezar de nuevo?')) {
      setBorradores({})
      setDatos(diagnosticoInicial())
    }
  }

  return (
    <>
      <Pagina>
        <Encabezado
          titulo={TITULO_DIAGNOSTICO}
          descripcion="Calcula con tus propias cifras cuánta plata se le escapa al mes a tu negocio y dónde."
        >
          <Boton onClick={empezar}>
            <RotateCcw size={16} aria-hidden /> Empezar de nuevo
          </Boton>
          <Boton
            variante="primario"
            disabled={hayErrores}
            onClick={() => imprimirConTitulo(TITULO_DIAGNOSTICO)}
          >
            <Printer size={16} aria-hidden /> Imprimir o PDF
          </Boton>
        </Encabezado>

        <div className="ui-columnas">
          <Tarjeta titulo="Tus cifras" className={estilos.entradas}>
            <p>Todos los campos son opcionales. Escribe los valores en pesos colombianos.</p>
            {CLAVES_CAMPOS.map((campo) => {
              const { etiqueta, tipo } = CAMPOS[campo]
              const invalido = borradores[campo] !== undefined
              return (
                <Campo
                  key={campo}
                  etiqueta={etiqueta}
                  ayuda={invalido ? MENSAJES[tipo] : undefined}
                  aria-invalid={invalido}
                  inputMode={tipo === 'dias' ? 'numeric' : 'decimal'}
                  maxLength={24}
                  value={formulario.entradas[campo]}
                  placeholder="0"
                  onChange={(e) => cambiar(campo, e.target.value)}
                />
              )
            })}
          </Tarjeta>
          <Resultados
            resultado={resultado}
            reduccion={datos.reduccion}
            cambiarReduccion={cambiarReduccion}
            hayErrores={hayErrores}
          />
        </div>

        <TarjetaPerfil {...marca} />

        <Tarjeta>
          <p className={estilos.demo}>
            H&amp;J Retail Lite reúne ventas, fiados, inventario y caja de un local en un solo
            computador.{' '}
            <a href={URL_DEMO_RETAIL_LITE} referrerPolicy="no-referrer">
              Mira la demo.
            </a>
          </p>
        </Tarjeta>
      </Pagina>
      <div className="solo-impresion">
        <Documento datos={formulario} resultado={resultado} perfil={marca.perfil} />
      </div>
    </>
  )
}

interface PropsResultados {
  resultado: ResultadoDiagnostico
  reduccion: number
  cambiarReduccion: (valor: number) => void
  hayErrores: boolean
}

function Resultados({ resultado, reduccion, cambiarReduccion, hayErrores }: PropsResultados) {
  const { mensual, anual, porcentajeVentas, escenarioMensual, escenarioAnual } = resultado
  return (
    <section className={estilos.resultados} aria-label="Resultados del diagnóstico">
      <div aria-live="polite">
        <Indicadores className={estilos.cifras}>
          <Indicador
            principal
            etiqueta="Pérdida estimada al mes"
            valor={formatearDineroCorto(mensual)}
            tono={mensual > 0n ? 'mal' : 'neutro'}
          />
          <Indicador etiqueta="Pérdida estimada al año" valor={formatearDineroCorto(anual)} />
          {porcentajeVentas !== null && (
            <Indicador
              etiqueta="De tus ventas del mes"
              valor={formatearProporcion(porcentajeVentas)}
            />
          )}
        </Indicadores>
      </div>

      <Tarjeta titulo="Fugas al mes" className={estilos.fugas}>
        <Barras
          filas={resultado.fugas.map(({ nombre, monto }, indice) => ({
            nombre,
            // La escala visual admite aproximación. La etiqueta conserva el monto exacto.
            valor: Number(monto),
            texto: formatearDineroCorto(monto),
            resaltada: indice === 0 && monto > 0n,
          }))}
          formato={formatearDineroCorto}
        />
      </Tarjeta>

      <Tarjeta titulo="Escenario que escoges tú">
        <label className={estilos.escenario}>
          <span>Si reduces estas pérdidas en un {reduccion} %</span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={reduccion}
            onChange={(e) => cambiarReduccion(e.target.valueAsNumber)}
          />
        </label>
        <dl className={estilos.escenarioCifras}>
          <div>
            <dt>Quedaría al mes</dt>
            <dd>{formatearDineroCorto(escenarioMensual)}</dd>
          </div>
          <div>
            <dt>Quedaría al año</dt>
            <dd>{formatearDineroCorto(escenarioAnual)}</dd>
          </div>
        </dl>
      </Tarjeta>

      <div className={estilos.avisos} role="note">
        {hayErrores && (
          <p role="status">Corrige los campos marcados para incluirlos en el cálculo e imprimir.</p>
        )}
        <p>{AVISO_ESTIMACION}</p>
        <p>{AVISO_DATOS}</p>
      </div>
    </section>
  )
}
