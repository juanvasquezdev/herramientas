import { useEffect, useRef, useState } from 'react'
import { almacenDelNavegador, guardar, leer } from './almacen'
import { CLAVE_PERFIL, esPerfil, guardarPerfil, type Perfil, perfilDeArranque } from './perfil'

/** Un perfil para las herramientas que imprimen documentos con la marca. */
export function usePerfil() {
  const [perfil, setPerfil] = useState(() => perfilDeArranque(almacenDelNavegador()))
  const actual = useRef(perfil)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    const almacen = almacenDelNavegador()
    if (!leer<Perfil | null>(almacen, CLAVE_PERFIL, null, esPerfil)) {
      guardar(almacen, CLAVE_PERFIL, actual.current)
    }
  }, [])

  function cambiar(cambios: Partial<Perfil>) {
    const resultado = guardarPerfil(almacenDelNavegador(), { ...actual.current, ...cambios })
    actual.current = resultado.perfil
    setPerfil(resultado.perfil)
    setAviso(resultado.aviso)
  }

  function reemplazar(nuevo: Perfil): boolean {
    if (!guardar(almacenDelNavegador(), CLAVE_PERFIL, nuevo)) return false
    actual.current = nuevo
    setPerfil(nuevo)
    setAviso('')
    return true
  }

  return { perfil, cambiar, reemplazar, aviso }
}
