# H&J Open

Nueve herramientas gratuitas para negocios y deporte. Cada una resuelve una tarea concreta, corre en el navegador, no pide cuenta y guarda los datos en el equipo de quien la usa.

Todas viven en un solo sitio: una página de inicio y una ruta por herramienta.

**En vivo:** https://juanvasquez-herramientas.vercel.app

| Tema claro | Tema oscuro |
|---|---|
| ![El inicio en tema claro, con las nueve herramientas](docs/inicio-claro.png) | ![El inicio en tema oscuro, con las nueve herramientas](docs/inicio-oscuro.png) |

## Qué hay

| Herramienta | Para qué sirve | Abrir | Código |
|---|---|---|---|
| **Cotizador** | Armar una cotización con descuentos por ítem o sobre el total, calcular el impuesto y exportar en PDF. | [/cotizador](https://juanvasquez-herramientas.vercel.app/cotizador) | [`apps/cotizador`](apps/cotizador) |
| **Propuesta de servicios** | Dejar por escrito alcance, entregables, valor y forma de pago, lista para firmar. | [/propuesta](https://juanvasquez-herramientas.vercel.app/propuesta) | [`apps/propuesta`](apps/propuesta) |
| **Precio y rentabilidad** | Calcular el precio, el margen y el punto de equilibrio, simular promociones y sacar una hoja en PDF. | [/rentabilidad](https://juanvasquez-herramientas.vercel.app/rentabilidad) | [`apps/rentabilidad`](apps/rentabilidad) |
| **Diagnóstico de pérdidas** | Estimar con tus cifras las pérdidas por fiado, caja, inventario y cuentas a mano. | `/diagnostico` en esta versión | [`apps/diagnostico`](apps/diagnostico) |
| **Registro de marcas** | Llevar las marcas de un atleta por prueba y ver la progresión. | [/marcas](https://juanvasquez-herramientas.vercel.app/marcas) | [`apps/marcas`](apps/marcas) |
| **Planificador de cargas** | Planear la semana de fuerza y compararla con la anterior. | [/cargas](https://juanvasquez-herramientas.vercel.app/cargas) | [`apps/cargas`](apps/cargas) |
| **Análisis de salto en video** | Medir ángulos y tiempo de contacto de un salto, cuadro por cuadro. | [/biomecanica](https://juanvasquez-herramientas.vercel.app/biomecanica) | [`apps/biomecanica`](apps/biomecanica) |
| **Calendario de contenido** | Organizar las publicaciones del mes y ver qué funciona mejor. | [/contenido](https://juanvasquez-herramientas.vercel.app/contenido) | [`apps/contenido`](apps/contenido) |
| **Control por gestos** | Manejar un reproductor, diapositivas o una pizarra con la mano frente a la cámara. | [/gestos](https://juanvasquez-herramientas.vercel.app/gestos) | [`apps/gestos`](apps/gestos) |

Cada carpeta tiene su propio README con el problema que resuelve, una captura y las decisiones que se tomaron.

## Tu marca

**Tu marca** reúne el logo, el nombre, el NIT, el sitio y el contacto para los documentos. Se guarda en el navegador y se puede editar desde el Cotizador, Propuesta de servicios, Precio y rentabilidad y Diagnóstico de pérdidas.

Usa **Descargar mi marca** para llevar esos datos a otro navegador. Allí, pulsa **Cargar una marca**, selecciona el archivo JSON, revisa el encabezado y confirma con **Reemplazar mi marca**. [Ver los pasos y límites del archivo.](apps/cotizador/README.md#tu-marca)

En **Paquete de personalización**, elige cómo quieres presentar tu marca.

- **Esencial** es el paquete inicial y muestra tu marca en los documentos.
- **Temporada** añade el sello Edición Temporada con una estrella y un filete champán.
- **Navidad** añade una guirnalda de pino, copos y filetes rojos y verdes.

Puedes revisar el encabezado al elegir el paquete. El sello de Temporada y los adornos de Navidad se imprimen en el Cotizador, Propuesta de servicios y Precio y rentabilidad. Las ediciones de temporada van hasta el **6 de enero de 2027**, en hora de Bogotá.

Desde el 7 de enero, **Tu marca** ofrece solo Esencial. Si tenías Temporada o Navidad, tus hojas salen como Esencial y conservas el nombre, el logo, los datos y los consecutivos. También puedes seguir cargando un archivo de marca de temporada.

![Vista de impresión del Cotizador en carta con Edición Navidad, una guirnalda y datos de ejemplo](docs/cotizador-navidad.png)

## Correrlo

Necesita Node 22.22 o más reciente.

```bash
npm install
npm run dev      # abre el sitio en http://localhost:5173, solo en este equipo
```

Para probarlo desde el celular usa `npm run dev:celular` y abre la dirección que aparece como **Network**. Hazlo solo en la wifi de tu casa y apágalo al terminar.

Otros comandos:

```bash
npm test             # pruebas de la lógica (Vitest)
npm run typecheck    # revisión de tipos
npm run lint         # estilo y errores comunes (Biome)
npm run format       # lo mismo, corrigiendo lo que se puede corregir solo
npm run build        # versión de producción en dist/
npm run check        # tipos, lint, pruebas y build seguidos; es lo que corre el CI
```

Las pruebas de punta a punta abren el sitio construido en un navegador y lo usan como una persona:

```bash
npx playwright install chromium   # una sola vez
npm run e2e
```

## Cómo está organizado

```
├── apps/                  una carpeta por herramienta
│   ├── cotizador/
│   ├── propuesta/
│   └── ...
├── shared/                lo que usan varias herramientas
│   ├── ui.tsx, ui.css       página, tarjeta, campo, botón, indicador, aviso y los colores de los dos temas
│   ├── tema.ts, useTema.ts  claro u oscuro: qué manda y cómo se recuerda
│   ├── identidad.ts         la categoría y el ícono de la herramienta abierta
│   ├── graficos.tsx         columnas, línea y barras, dibujadas en SVG
│   ├── documento.tsx        el membrete de los PDF
│   ├── useGuardadoLocal.ts  un useState que no se pierde al recargar
│   ├── perfil.ts            los datos de la empresa, compartidos entre herramientas
│   ├── vigencia.ts          hasta cuándo se muestran las ediciones de temporada
│   ├── archivoDeRespaldo.ts la copia de seguridad en un archivo
│   ├── numero.ts, dinero.ts, fecha.ts   leer y dar formato
│   ├── csv.ts, archivo.ts   exportar a Excel y descargar
│   └── vision.ts            la carga de MediaPipe, para las dos que usan la cámara o video
├── src/                   el cascarón del sitio
│   ├── herramientas.ts      el registro: de aquí salen las rutas, el inicio y la barra de abajo
│   ├── Marco.tsx            lo que no cambia entre pantallas: las dos barras y la entrada animada
│   ├── MarcoHerramienta.tsx le pasa a cada herramienta su categoría y su ícono
│   ├── politicas.ts         la privacidad y los términos; Politica.tsx los muestra
│   └── Inicio.tsx
└── e2e/                   pruebas de punta a punta (Playwright)
```

Dentro de cada herramienta el código se parte igual:

- **La pantalla** (`Cotizador.tsx`): formulario y estado. No hace cuentas.
- **La lógica** (`calculo.ts`, `modelo.ts`): funciones puras, sin React. Es lo que llevan las pruebas.
- **Los estilos** (`*.module.css`): solo los de esa herramienta.

## Decisiones

- **Un solo sitio y no un proyecto por herramienta.** Se instala y se despliega una vez, y el código repetido (formato de plata, guardado, botones, gráficos) existe en un solo lugar.
- **Cada herramienta se carga cuando se abre.** El registro usa `lazy()`, así la página de inicio no baja el código de las demás. Las dos que usan visión por computador pesan varios megas y solo los paga quien las abre.
- **Los datos de uso se quedan en el navegador.** Las herramientas que ofrecen la descarga de una copia de seguridad permiten conservar su trabajo en otro lugar si el navegador borra los datos.
- **Lo guardado se valida al leerlo y tiene versión.** Si el dato está dañado, la herramienta arranca limpia en vez de romperse. Si es de una versión anterior, se migra.
- **La temporada termina al mostrar, no al guardar.** La fecha de cierre se compara cuando se dibuja la tarjeta o la hoja. El paquete que la persona guardó no se toca.
- **Las cuentas se prueban sin navegador.** La lógica de los cálculos corre aparte del formulario y tiene sus propias pruebas.
- **El PDF sale de la impresión del navegador.** Una hoja de estilos de impresión muestra el documento y oculta el formulario. No hace falta ninguna librería de PDF.
- **Los gráficos están hechos a mano en SVG.** Son tres tipos y una librería de gráficos pesaría más que todo el resto del sitio. Los de columnas y de línea se pueden leer con teclado y traen sus datos en una tabla.
- **El video y la cámara no salen del equipo.** La detección corre en el navegador con MediaPipe. Lo único que se descarga es el modelo, desde los servidores de Google, la primera vez. Esa librería también intenta mandarle a Google mediciones de su rendimiento: la política de `vercel.json` no deja que salgan.
- **El navegador solo hace lo que está en la lista.** `vercel.json` manda las cabeceras de seguridad: qué guiones corren, a dónde se puede conectar el sitio y que la cámara es solo suya. La vista previa usa las mismas, así que las pruebas de punta a punta corren con ellas.
- **Biome en vez de ESLint y Prettier.** Hace las dos cosas con una sola configuración y ya funciona con TypeScript 7.
- **Dos temas con las mismas variables.** Los colores viven en variables de CSS que se definen dos veces, una por tema. Ninguna herramienta sabe en qué tema está. El tema sigue al equipo hasta que la persona elige; un script mínimo en `index.html` lo pone antes de pintar, para que no se vea un destello. Lo que se imprime sale siempre en claro.
- **La base es la de Nudo y de todos los sistemas de H&J.** Blanco y negro puro (`#FAFAFA` y `#0A0A0A`) con grises neutros y sin color de acento. Las categorías ya no tienen color: se distinguen por su nombre y su ícono. Cada pantalla sigue recibiendo su color en `--c`, que ahora es la tinta, así que ninguna herramienta tuvo que cambiar. Los colores de estado (bien, alerta, mal) y los de los gráficos de varias series se quedan, porque dicen algo.
- **Buscar y filtrar en el inicio.** El buscador ignora tildes y mayúsculas, y cada palabra puede estar en el nombre, el resumen o la categoría. La tecla `/` lleva al buscador y `Esc` lo borra. La búsqueda y la categoría quedan en la dirección (`?q=pdf&c=negocio`), así que se pueden compartir. El texto se copia a la dirección un momento después de escribir: si el campo leyera directo de la dirección, al escribir rápido se perderían letras.
- **Cambiar de herramienta sin volver al inicio.** La barra de abajo está en todas las pantallas. El código de cada herramienta empieza a bajar cuando el cursor pasa por su ícono, así el cambio se siente inmediato. Al cambiar, la pantalla entra con una animación corta, que se apaga si el equipo pide menos movimiento.
- **Las fuentes van dentro del sitio.** Space Grotesk, Geist y Geist Mono se instalan como paquetes y se sirven desde el mismo dominio. No se le pide nada a otro servidor.

## Agregar una herramienta

1. Crear `apps/<nombre>/` con la pantalla como `export default`.
2. Sacar las cuentas a un archivo aparte y escribirles pruebas.
3. Usar lo de `shared/` en vez de copiar: `Pagina`, `Tarjeta`, `Campo`, `Boton`, `useGuardadoLocal`, `formatearDinero`.
4. Agregarla en `src/herramientas.ts` con su categoría, su ícono y un nombre corto. Con eso ya tiene ruta, color, lugar en el inicio y en la barra de abajo, y entra a las pruebas de punta a punta.
5. Escribir su `README.md` con el problema que resuelve y una captura.
6. `npm run check` y `npm run e2e` en verde antes del commit.

Un cuidado con los nombres: dos archivos de la misma carpeta no pueden llamarse igual cambiando solo mayúsculas (`Gestos.tsx` y `gestos.ts`). En Linux son dos archivos; en Windows y en macOS son el mismo, y los imports se cruzan.

## Stack

React 19, TypeScript, Vite, React Router, Vitest, Playwright y Biome. MediaPipe para la detección de postura y de gestos. Tipografías Space Grotesk, Geist y Geist Mono. GitHub Actions corre tipos, lint, pruebas y build en Linux y en Windows, y las pruebas de punta a punta, en cada push a `main` y en cada pull request.

## Privacidad, términos y licencia

El sitio publica su [privacidad](https://juanvasquez-herramientas.vercel.app/privacidad) y sus [términos](https://juanvasquez-herramientas.vercel.app/terminos), con enlace al final de cada pantalla. Los textos viven en `src/politicas.ts` y dicen solo lo que el sitio hace: si una herramienta empieza a mandar algo afuera, eso cambia primero.

El código es de Juan José Vásquez, con todos los derechos reservados (ver [`LICENSE`](LICENSE)). Está a la vista para que se pueda revisar. Las licencias de lo que hicieron otros están en `public/licencias.txt`, que se vuelve a escribir con `node scripts/licencias.mjs` cuando entra una dependencia nueva. Para reportar una falla de seguridad, sigue [`SECURITY.md`](SECURITY.md).

---

Hecho por [Juan Vasquez](https://juanvasquez.vercel.app).
