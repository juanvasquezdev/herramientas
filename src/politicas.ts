/**
 * La política de privacidad y los términos del sitio.
 *
 * Lo mínimo que tiene que decir la política sale del Decreto 1074 de 2015, artículo
 * 2.2.2.25.3.1: quién responde, qué datos, para qué, qué derechos hay, cómo se piden y
 * desde cuándo rige. Solo dice lo que el sitio hace de verdad: si una herramienta empieza
 * a mandar algo afuera, esto y las cabeceras de vercel.json cambian primero.
 */

/** El correo para pedir los datos. Es el mismo que ya es público en el portafolio. */
export const CORREO_DATOS = 'juanjosevasquez1313@gmail.com'

export const VIGENCIA = 'Vigente desde el 29 de diciembre de 2026.'

export interface Parte {
  titulo: string
  parrafos?: string[]
  puntos?: string[]
  /** Muestra debajo el correo para pedir los datos. */
  correo?: boolean
  /** Muestra debajo el enlace a las licencias de lo que hicieron otros. */
  licencias?: boolean
}

export interface Politica {
  ruta: 'privacidad' | 'terminos'
  /** Una sola palabra, para el pie. */
  corto: string
  titulo: string
  entrada: string
  partes: Parte[]
}

export const politicas: Politica[] = [
  {
    ruta: 'privacidad',
    corto: 'Privacidad',
    titulo: 'Privacidad y cookies',
    entrada:
      'Lo que escribes en las herramientas se queda en tu navegador. No hay cuenta, analítica ni publicidad.',
    partes: [
      {
        titulo: 'Quién responde',
        parrafos: [
          'Juan José Vásquez, persona natural y fundador de la marca H&J Company Systems, responde por este sitio. Su domicilio es Cali, Valle del Cauca, Colombia.',
        ],
        correo: true,
      },
      {
        titulo: 'Qué pasa con lo que escribes',
        puntos: [
          'Tus cotizaciones, propuestas, cuentas, marcas, cargas, publicaciones y tu logo se guardan solo en este navegador. No nos llegan: no los podemos ver ni recuperar.',
          'El video del salto y la imagen de la cámara se procesan en tu equipo. No se graban ni se envían. La cámara se prende solo cuando lo pides.',
          'Para borrarlo todo, borra los datos de este sitio en tu navegador. Si algo te sirve, descarga antes una copia.',
        ],
      },
      {
        titulo: 'Qué reciben otras empresas',
        puntos: [
          'La que aloja el sitio anota datos técnicos de cada visita, como la dirección de red y la hora, para entregar las páginas y frenar abusos. Puede guardarlos fuera de Colombia.',
          'Análisis de salto en video y Control por gestos descargan de Google el modelo que reconoce el cuerpo y la mano. Google ve entonces tu dirección de red, como en cualquier descarga, pero no el video ni la imagen de la cámara.',
          'Esa pieza de Google también intenta mandarle mediciones de su rendimiento. Este sitio las bloquea.',
        ],
      },
      {
        titulo: 'Cookies',
        parrafos: [
          'Este sitio no usa cookies. Guarda en tu navegador lo que necesita para funcionar: tu trabajo, los datos de tu marca y si prefieres el tema claro o el oscuro. Nada de eso sirve para seguirte, y por eso no te sale un aviso para aceptarlo.',
        ],
      },
      {
        titulo: 'Si escribes datos de otras personas',
        parrafos: [
          'El nombre, el documento o el teléfono de tus clientes son datos personales, y quien los escribe responde por ellos. Úsalos con su permiso y solo para lo que les dijiste. Si el computador es compartido, borra lo guardado al terminar.',
        ],
      },
      {
        titulo: 'Si nos escribes',
        parrafos: [
          'Recibimos tu nombre, tu medio de contacto y lo que nos cuentes, y lo usamos para responderte. Se borra cuando deja de hacer falta, salvo que una ley obligue a conservarlo. No vendemos datos ni los pasamos a nadie para publicidad.',
        ],
      },
      {
        titulo: 'Tus derechos',
        parrafos: ['La Ley 1581 de 2012 te deja, sin pagar nada:'],
        puntos: [
          'Conocer, actualizar y corregir tus datos.',
          'Pedir la prueba de que nos autorizaste a usarlos y saber qué uso les hemos dado.',
          'Pedir que los borremos o retirar tu autorización, salvo que una ley o un contrato obligue a conservarlos.',
          'Presentar una queja ante la Superintendencia de Industria y Comercio, después de habernos hecho la consulta o el reclamo.',
        ],
      },
      {
        titulo: 'Cómo pedirlo',
        parrafos: [
          'Escribe al correo de arriba con tu nombre, lo que necesitas y dónde te respondemos. Lo atiende Juan José Vásquez.',
          'Una consulta se responde en máximo 10 días hábiles y un reclamo en máximo 15. Si hace falta más tiempo, te avisamos antes, con el motivo y la fecha.',
        ],
      },
      {
        titulo: 'Menores de edad',
        parrafos: [
          'El sitio no le pide datos a nadie. Si eres menor de edad, úsalo con la persona que responde por ti.',
        ],
      },
      {
        titulo: 'Cambios',
        parrafos: [
          'Si cambia algo importante, lo publicamos aquí antes de aplicarlo, con la fecha nueva.',
        ],
      },
    ],
  },
  {
    ruta: 'terminos',
    corto: 'Términos',
    titulo: 'Términos de uso',
    entrada: 'Las reglas de estas herramientas, en corto. Al usarlas, las aceptas.',
    partes: [
      {
        titulo: 'Qué puedes hacer',
        parrafos: [
          'Usarlas gratis y sin cuenta, para tu negocio o tu entrenamiento. Los documentos que armas son tuyos.',
        ],
      },
      {
        titulo: 'Son una ayuda, no un profesional',
        puntos: [
          'Los resultados salen de las cifras que escribes. Revísalos antes de decidir, cobrar o firmar.',
          'Una cotización o una propuesta hecha aquí no es una factura electrónica ni un contrato revisado por un abogado.',
          'El planificador de cargas y el análisis de salto no reemplazan a un entrenador ni a un profesional de la salud.',
        ],
      },
      {
        titulo: 'Tus copias',
        parrafos: [
          'Lo guardado vive en tu navegador y se puede perder si lo limpias, cambias de equipo o usas una ventana privada. Descarga una copia de lo que te importe: nosotros no la tenemos.',
        ],
      },
      {
        titulo: 'Lo que no se puede hacer',
        puntos: [
          'Usar un nombre, un logo o una marca ajena para engañar a alguien.',
          'Saltarse una protección o sobrecargar el sitio.',
        ],
      },
      {
        titulo: 'De quién es',
        parrafos: [
          'El código, los textos, el diseño y la marca H&J son de Juan José Vásquez. El código está a la vista para que se pueda revisar. Copiarlo, modificarlo o publicarlo necesita su permiso por escrito.',
          'Las tipografías y las piezas de otros autores conservan su propia licencia.',
        ],
        licencias: true,
      },
      {
        titulo: 'Hasta dónde respondemos',
        parrafos: [
          'Cuidamos que funcione bien, pero puede tener errores o pausas, y puede cambiar. No respondemos por lo que se decida solo con estos resultados.',
          'Nada de esto te quita los derechos que la ley te da como consumidor.',
        ],
      },
      {
        titulo: 'Ley que aplica',
        parrafos: ['Estos términos se rigen por las leyes de Colombia.'],
      },
    ],
  },
]
