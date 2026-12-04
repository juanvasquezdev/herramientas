import { useState } from 'react'
import { esDecimalEntreCeroY } from './numero'
import { Campo } from './ui'

interface Props {
  etiqueta: string
  nombreAccesible?: string
  valor: string
  maximo?: number
  alCambiar: (valor: string) => void
}

export function CampoDescuento({ etiqueta, nombreAccesible, valor, maximo, alCambiar }: Props) {
  const [invalido, setInvalido] = useState<string | null>(null)

  return (
    <Campo
      etiqueta={etiqueta}
      aria-label={nombreAccesible}
      inputMode="decimal"
      value={invalido ?? valor}
      aria-invalid={invalido !== null}
      ayuda={
        invalido !== null
          ? maximo === undefined
            ? 'Escribe un valor mayor o igual a cero.'
            : `Escribe un porcentaje entre 0 y ${maximo}.`
          : undefined
      }
      onChange={(e) => {
        const texto = e.target.value
        const valido = esDecimalEntreCeroY(texto, maximo)
        setInvalido(valido ? null : texto)
        alCambiar(valido ? texto : '')
      }}
      onBlur={() => setInvalido(null)}
    />
  )
}
