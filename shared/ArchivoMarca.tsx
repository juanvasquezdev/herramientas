import { type ChangeEvent, useEffect, useId, useRef, useState } from 'react'
import { descargarTexto, paraNombreDeArchivo } from './archivo'
import { crearRespaldo } from './archivoDeRespaldo'
import { MembreteDeMarca } from './documento'
import { leerArchivoMarca, type Perfil } from './perfil'
import estilos from './tarjetaPerfil.module.css'
import { Aviso, Boton } from './ui'

export function ArchivoMarca({
  perfil,
  alReemplazar,
}: {
  perfil: Perfil
  alReemplazar: (perfil: Perfil) => boolean
}) {
  const selector = useRef<HTMLInputElement>(null)
  const dialogo = useRef<HTMLDialogElement>(null)
  const turno = useRef(0)
  const titulo = useId()
  const [pendiente, setPendiente] = useState<{ perfil: Perfil; aviso: string } | null>(null)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  useEffect(
    () => () => {
      turno.current += 1
    },
    [],
  )

  useEffect(() => {
    if (pendiente && dialogo.current && !dialogo.current.open) dialogo.current.showModal()
  }, [pendiente])

  function descargar() {
    descargarTexto(
      `marca-${paraNombreDeArchivo(perfil.nombre, 'mi-marca')}.json`,
      crearRespaldo('perfil', perfil),
      'application/json',
    )
  }

  async function cargar(evento: ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!archivo) return
    const actual = ++turno.current
    setError('')
    setMensaje('Preparando la marca…')
    const resultado = await leerArchivoMarca(archivo)
    if (actual !== turno.current) return
    setMensaje('')
    if (resultado.ok) setPendiente(resultado)
    else setError(resultado.motivo)
  }

  function confirmar() {
    if (!pendiente) return
    if (alReemplazar(pendiente.perfil)) setMensaje('Marca cargada.')
    else setError('El navegador no pudo guardar la marca del archivo. Tu marca actual se conserva.')
    dialogo.current?.close()
  }

  return (
    <>
      <div className={estilos.logoAcciones}>
        <Boton onClick={descargar}>Descargar mi marca</Boton>
        <Boton onClick={() => selector.current?.click()}>Cargar una marca</Boton>
        <input
          ref={selector}
          type="file"
          accept=".json,application/json"
          aria-label="Archivo de marca"
          hidden
          onChange={cargar}
        />
      </div>
      <span role="status">{mensaje}</span>
      {error && <Aviso tono="error">{error}</Aviso>}
      <dialog
        ref={dialogo}
        className={estilos.dialogo}
        aria-labelledby={titulo}
        onClose={() => setPendiente(null)}
      >
        {pendiente && (
          <>
            <h3 id={titulo} className="ui-tarjeta-titulo">
              Esto reemplaza tu marca actual
            </h3>
            <div className={estilos.vista}>
              <MembreteDeMarca perfil={pendiente.perfil} tipo="Documento" renglones={[]} />
            </div>
            {pendiente.aviso && <Aviso>{pendiente.aviso}</Aviso>}
            <div className={estilos.logoAcciones}>
              <Boton onClick={() => dialogo.current?.close()}>Cancelar</Boton>
              <Boton variante="primario" onClick={confirmar}>
                Reemplazar mi marca
              </Boton>
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
