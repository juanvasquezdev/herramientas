import { Building2 } from 'lucide-react'
import { type ChangeEvent, useEffect, useId, useRef, useState } from 'react'
import { ArchivoMarca } from './ArchivoMarca'
import { MembreteDeMarca } from './documento'
import { prepararLogo } from './logo'
import {
  esColorDocumento,
  LARGOS_PERFIL,
  PAQUETES_MARCA,
  type PaqueteMarca,
  type Perfil,
} from './perfil'
import estilos from './tarjetaPerfil.module.css'
import { Aviso, Boton, Campo, Tarjeta } from './ui'
import { usePaqueteVigente } from './vigencia'

interface Props {
  perfil: Perfil
  cambiar: (cambios: Partial<Perfil>) => void
  reemplazar: (perfil: Perfil) => boolean
  aviso: string
}

const paquetes: Record<PaqueteMarca, { nombre: string; descripcion: string }> = {
  esencial: { nombre: 'Esencial', descripcion: 'Tu marca en tus documentos.' },
  temporada: {
    nombre: 'Temporada',
    descripcion: 'Tu marca y el sello Edición Temporada en la hoja.',
  },
  navidad: {
    nombre: 'Navidad',
    descripcion: 'Tu marca con la edición navideña: colores y adornos de Navidad en la hoja.',
  },
}

/** Los datos que aparecen en el encabezado de los documentos de la empresa. */
export function TarjetaPerfil({ perfil, cambiar, reemplazar, aviso }: Props) {
  const selector = useRef<HTMLInputElement>(null)
  const idPaquetes = useId()
  const idVistaPrevia = useId()
  const solicitud = useRef(0)
  const [errorLogo, setErrorLogo] = useState('')
  const [color, setColor] = useState(perfil.colorDocumento ?? '')
  const { vigente, paquete: elegido } = usePaqueteVigente(perfil.paquete)
  const ofrecidos = vigente ? PAQUETES_MARCA : (['esencial'] as const)
  const colorInvalido = color !== '' && !esColorDocumento(color)

  useEffect(
    () => () => {
      solicitud.current += 1
    },
    [],
  )

  async function cargarLogo(evento: ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!archivo) return

    const turno = ++solicitud.current
    setErrorLogo('')
    try {
      const logo = await prepararLogo(archivo)
      if (turno === solicitud.current) cambiar({ logo })
    } catch (error) {
      if (turno === solicitud.current) {
        setErrorLogo(error instanceof Error ? error.message : 'No pudimos preparar el logo.')
      }
    }
  }

  function quitarLogo() {
    solicitud.current += 1
    setErrorLogo('')
    cambiar({ logo: undefined })
  }

  function aplicarMarca(nueva: Perfil) {
    if (!reemplazar(nueva)) return false
    solicitud.current += 1
    setErrorLogo('')
    setColor(nueva.colorDocumento ?? '')
    return true
  }

  return (
    <Tarjeta titulo="Tu marca" icono={<Building2 size={15} aria-hidden />}>
      <Campo
        etiqueta="Nombre"
        value={perfil.nombre}
        onChange={(e) => cambiar({ nombre: e.target.value })}
        placeholder="Nombre de tu empresa o el tuyo"
        autoComplete="organization"
        maxLength={LARGOS_PERFIL.nombre}
      />
      <Campo
        etiqueta="Correo"
        type="email"
        value={perfil.correo}
        onChange={(e) => cambiar({ correo: e.target.value })}
        placeholder="contacto@tuempresa.com"
        autoComplete="email"
        maxLength={LARGOS_PERFIL.correo}
      />
      <Campo
        etiqueta="Teléfono"
        type="tel"
        value={perfil.telefono}
        onChange={(e) => cambiar({ telefono: e.target.value })}
        placeholder="Opcional"
        autoComplete="tel"
        maxLength={LARGOS_PERFIL.telefono}
      />
      <Campo
        etiqueta="NIT"
        value={perfil.nit ?? ''}
        onChange={(e) => cambiar({ nit: e.target.value })}
        placeholder="Opcional"
        maxLength={LARGOS_PERFIL.nit}
      />
      <Campo
        etiqueta="Sitio web"
        value={perfil.sitio ?? ''}
        onChange={(e) => cambiar({ sitio: e.target.value })}
        placeholder="Opcional"
        autoComplete="url"
        inputMode="url"
        maxLength={LARGOS_PERFIL.sitio}
      />
      <Campo
        etiqueta="Color del documento"
        value={color}
        onChange={(e) => {
          const valor = e.target.value
          setColor(valor)
          cambiar({ colorDocumento: esColorDocumento(valor) ? valor : undefined })
        }}
        aria-invalid={colorInvalido}
        ayuda={
          colorInvalido
            ? 'Usaremos negro. Escribe un código hexadecimal con contraste sobre blanco, como #243A55.'
            : 'Opcional. Escribe un código como #243A55 para el título y la línea al imprimir.'
        }
      />

      <div className={estilos.logoAcciones}>
        <input
          ref={selector}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          aria-label="Logo"
          hidden
          onChange={cargarLogo}
        />
        <Boton onClick={() => selector.current?.click()}>
          {perfil.logo ? 'Cambiar logo' : 'Subir logo'}
        </Boton>
        {perfil.logo && <Boton onClick={quitarLogo}>Quitar logo</Boton>}
      </div>
      {(errorLogo || aviso) && <Aviso tono="error">{errorLogo || aviso}</Aviso>}

      <label className={estilos.casilla}>
        <input
          type="checkbox"
          checked={perfil.mostrarCredito !== false}
          onChange={(e) => cambiar({ mostrarCredito: e.target.checked })}
        />
        <span>Mostrar «Hecho con H&J Open» en mis documentos</span>
      </label>

      <fieldset
        className={estilos.paquetes}
        aria-describedby={vigente ? `${idPaquetes}-fecha` : undefined}
      >
        <legend className="ui-etiqueta">Paquete de personalización</legend>
        {ofrecidos.map((paquete) => {
          const id = `${idPaquetes}-${paquete}`
          return (
            <label className={estilos.paquete} key={paquete}>
              <input
                type="radio"
                name={idPaquetes}
                checked={elegido === paquete}
                aria-labelledby={`${id}-nombre`}
                aria-describedby={`${id}-descripcion`}
                onChange={() => cambiar({ paquete })}
              />
              <span>
                <strong id={`${id}-nombre`}>{paquetes[paquete].nombre}</strong>
                <span id={`${id}-descripcion`} className={estilos.descripcionPaquete}>
                  {paquetes[paquete].descripcion}
                </span>
              </span>
            </label>
          )
        })}
      </fieldset>
      {vigente && (
        <>
          <p id={`${idPaquetes}-fecha`} className="ui-ayuda">
            Las ediciones de temporada van hasta el 6 de enero de 2027.
          </p>

          <p className="ui-ayuda">
            Las ediciones se imprimen en el Cotizador, la Propuesta y Precio y rentabilidad.
          </p>
        </>
      )}

      <section aria-labelledby={idVistaPrevia} className={estilos.vistaPaquete}>
        <h3 id={idVistaPrevia} className="ui-rotulo">
          Vista previa del encabezado con el paquete {paquetes[elegido].nombre}
        </h3>
        <div className={`doc ${estilos.papelPrevia}`} aria-hidden="true">
          <MembreteDeMarca perfil={perfil} tipo="Documento" renglones={[]} admiteTemporada />
        </div>
      </section>
      <ArchivoMarca perfil={perfil} alReemplazar={aplicarMarca} />
    </Tarjeta>
  )
}
