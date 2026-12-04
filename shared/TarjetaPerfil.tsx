import { Building2 } from 'lucide-react'
import { type ChangeEvent, useEffect, useRef, useState } from 'react'
import { MembreteDeMarca } from './documento'
import { prepararLogo } from './logo'
import { esColorDocumento, type Perfil } from './perfil'
import estilos from './tarjetaPerfil.module.css'
import { Aviso, Boton, Campo, Tarjeta } from './ui'

interface Props {
  perfil: Perfil
  cambiar: (cambios: Partial<Perfil>) => void
  aviso: string
}

/** Los datos que aparecen en el encabezado de los documentos de la empresa. */
export function TarjetaPerfil({ perfil, cambiar, aviso }: Props) {
  const selector = useRef<HTMLInputElement>(null)
  const solicitud = useRef(0)
  const [errorLogo, setErrorLogo] = useState('')
  const [color, setColor] = useState(perfil.colorDocumento ?? '')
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

  return (
    <Tarjeta titulo="Tu marca" icono={<Building2 size={15} aria-hidden />}>
      <Campo
        etiqueta="Nombre"
        value={perfil.nombre}
        onChange={(e) => cambiar({ nombre: e.target.value })}
        placeholder="Nombre de tu empresa o el tuyo"
        autoComplete="organization"
      />
      <Campo
        etiqueta="Correo"
        type="email"
        value={perfil.correo}
        onChange={(e) => cambiar({ correo: e.target.value })}
        placeholder="contacto@tuempresa.com"
        autoComplete="email"
      />
      <Campo
        etiqueta="Teléfono"
        type="tel"
        value={perfil.telefono}
        onChange={(e) => cambiar({ telefono: e.target.value })}
        placeholder="Opcional"
        autoComplete="tel"
      />
      <Campo
        etiqueta="NIT"
        value={perfil.nit ?? ''}
        onChange={(e) => cambiar({ nit: e.target.value })}
        placeholder="Opcional"
      />
      <Campo
        etiqueta="Sitio web"
        value={perfil.sitio ?? ''}
        onChange={(e) => cambiar({ sitio: e.target.value })}
        placeholder="Opcional"
        autoComplete="url"
        inputMode="url"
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

      <section aria-label="Vista previa del encabezado" className={estilos.vista}>
        <h3 className="ui-rotulo">Vista previa del encabezado</h3>
        <MembreteDeMarca perfil={perfil} tipo="Documento" renglones={[]} />
      </section>
    </Tarjeta>
  )
}
