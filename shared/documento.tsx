import type { CSSProperties } from 'react'
import type { Perfil } from './perfil'
import './documento.css'

interface Props {
  /** Quién emite el documento: la empresa o el atleta. Va grande a la izquierda. */
  marca: string
  /** Una línea bajo la marca: correo y teléfono, o disciplina y entrenador. */
  detalle?: string
  /** COTIZACIÓN, PROPUESTA DE SERVICIOS, REPORTE... */
  tipo: string
  /** Renglones bajo el tipo: número, fecha, validez. Los vacíos se omiten. */
  renglones: Array<string | false | undefined>
  perfil?: Perfil
}

/** El encabezado que comparten todos los documentos que se imprimen. */
export function Membrete({ marca, detalle, tipo, renglones, perfil }: Props) {
  const color: CSSProperties & { '--doc-color'?: string } = {
    '--doc-color': perfil?.colorDocumento,
  }
  return (
    <header
      className={perfil ? 'doc-encabezado doc-encabezado-marca' : 'doc-encabezado'}
      style={perfil ? color : undefined}
    >
      <div>
        {perfil?.logo && <img className="doc-logo" src={perfil.logo} alt="Logo" />}
        <p className="doc-marca">{marca}</p>
        {perfil?.nit && <p className="doc-suave">NIT {perfil.nit}</p>}
        {perfil?.sitio && <p className="doc-suave">{perfil.sitio}</p>}
        {detalle && <p className="doc-suave">{detalle}</p>}
      </div>
      <div className="doc-derecha">
        <p className="doc-tipo">{tipo}</p>
        {renglones.filter(Boolean).map((renglon) => (
          <p key={String(renglon)} className="doc-suave">
            {renglon}
          </p>
        ))}
      </div>
    </header>
  )
}

interface PropsDeMarca extends Pick<Props, 'tipo' | 'renglones'> {
  perfil: Perfil
}

export function MembreteDeMarca({ perfil, tipo, renglones }: PropsDeMarca) {
  return (
    <Membrete
      marca={perfil.nombre || 'Tu empresa'}
      detalle={[perfil.correo, perfil.telefono].filter(Boolean).join(' · ')}
      perfil={perfil}
      tipo={tipo}
      renglones={renglones}
    />
  )
}

export function CreditoDocumento({ perfil }: { perfil: Perfil }) {
  return perfil.mostrarCredito === false ? null : (
    <footer className="doc-credito">Hecho con H&J Open</footer>
  )
}
