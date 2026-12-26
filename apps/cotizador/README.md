# Cotizador

Arma una cotización y la exporta en PDF, sin Word ni Excel.

**Abrirlo:** https://juanvasquez-herramientas.vercel.app/cotizador

![Tres ítems con descuento por ítem, descuento total en pesos e impuesto](../../docs/cotizador-descuentos.png)

*Pantalla real · Datos de ejemplo.*

## El problema

Quien vende servicios o productos por encargo cotiza varias veces por semana. Lo normal es copiar un documento viejo, cambiarle el cliente y los valores a mano y volver a sumar. Ahí es donde se cuela un total mal calculado o el nombre del cliente anterior.

## Qué hace

- Calcula el total de cada línea, los descuentos, el subtotal, el impuesto y el total mientras se escribe.
- Exporta un documento limpio en PDF desde la ventana de impresión del navegador.
- Guarda todo en el navegador: si se cierra la pestaña, la cotización sigue ahí.
- El botón **Nueva** limpia el cliente, los ítems y los descuentos. Conserva el impuesto, la validez y las notas, y sube el consecutivo (`COT-0001` → `COT-0002`).
- **Tu marca** comparte los datos de la empresa con [Propuesta de servicios](../propuesta), [Precio y rentabilidad](../rentabilidad) y [Diagnóstico de pérdidas](../diagnostico).
- Descarga una copia de seguridad en un archivo y la vuelve a cargar, por ejemplo para pasar los datos a otro equipo.
- Funciona en celular: cada ítem pasa a ser un bloque en vez de una fila.

## Descuentos

1. En **Desc. %**, escribe de 0 a 100 para aplicar un descuento a ese ítem. Puedes dejar el campo vacío.
2. Para aplicar otro descuento a toda la cotización, elige **Porcentaje (%)** o **Pesos ($)** en **Tipo de descuento total**. El descuento se aplica al subtotal de los ítems, después de sus descuentos y antes del impuesto. Si el descuento en pesos supera el subtotal, se aplica hasta el subtotal y aparece un aviso.
3. Revisa el total y pulsa **Exportar PDF**. La columna **Desc.** aparece en la hoja cuando algún ítem tiene descuento. El descuento total también aparece en el resumen si se aplicó.

## Tu marca

Escribe el nombre, el contacto, el NIT y el sitio web. Puedes subir, cambiar o quitar un logo PNG, JPEG o WebP. El navegador guarda una copia del logo de hasta 480 px de lado mayor y 200 KB.

![Formulario de Tu marca con los botones para descargar y cargar un archivo](../../docs/tu-marca-archivo.png)

*Pantalla real · Datos de ejemplo.*

1. Pulsa **Descargar mi marca** para guardar como JSON el logo, los datos de la empresa y las preferencias del documento.
2. Pulsa **Cargar una marca** para abrir un archivo de marca de hasta 1 MB. Revisa el encabezado y confirma con **Reemplazar mi marca**. Si el color del archivo queda muy claro sobre blanco, verás un aviso y la hoja usará negro.

En **Paquete de personalización**, elige **Esencial** para usar tu marca, **Temporada** para sumar el sello con estrella o **Navidad** para añadir los adornos navideños. Las ediciones de temporada van hasta el **6 de enero de 2027**, en hora de Bogotá, y se imprimen en el Cotizador, la Propuesta de servicios y Precio y rentabilidad. Desde el 7 de enero solo se ofrece Esencial y todas las hojas salen así, con tu marca completa. Antes de enviar la hoja, revisa el logo, el NIT y el encabezado en **Exportar PDF**. Puedes desmarcar **Mostrar «Hecho con H&J Open» en mis documentos** si lo prefieres.

![Encabezado de la cotización impresa con el sello de Edición Temporada](../../docs/sello-temporada.png)

*Documento real · Datos de ejemplo.*

## Cómo está hecho

| Archivo | Qué tiene |
|---|---|
| `Cotizador.tsx` | El formulario y el estado. |
| `Documento.tsx` | La cotización como sale en el papel. |
| `calculo.ts` | Total por línea, descuentos, subtotal, impuesto y total. |
| `cotizacion.ts` | La forma de una cotización, cómo se crea, cómo se reinicia y cómo se valida. |
| `*.test.ts` | Pruebas de los dos archivos de lógica. |

## Decisiones

- **Los números se guardan como texto.** Un campo numérico puede estar vacío mientras la persona escribe. Guardar el texto tal cual y convertirlo solo al calcular evita que el campo salte a `0` o a `NaN`.
- **Todo se redondea a centavos en cada paso.** Así lo que se ve en pantalla suma exacto con lo que sale en el PDF, y no aparecen errores de coma flotante como `0.1 + 0.2`.
- **Vacíos y negativos cuentan como cero.** Una cotización a medio llenar nunca muestra un total raro.
- **La fecha es la del equipo, no la de UTC.** Con `toISOString()` una cotización hecha en Colombia después de las 7 p. m. salía con la fecha del día siguiente.
- **Siempre queda una fila.** El botón de quitar se desactiva cuando solo hay un ítem.
- **Lo guardado tiene versión.** La primera versión guardaba la empresa dentro de la cotización. Cuando la empresa pasó a ser un dato compartido, lo que ya había en el navegador de cada persona se migró en vez de perderse, y eso tiene su prueba.

## Ideas para después

- Elegir la moneda.
- Guardar varias cotizaciones y volver a abrir una anterior.
