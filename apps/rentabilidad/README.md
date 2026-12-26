# Precio y rentabilidad

Calcula a cómo hay que vender algo para cubrir los costos y ganar lo que se quiere, o cuánto deja el precio que ya se tiene.

**Abrirla:** https://juanvasquez-herramientas.vercel.app/rentabilidad

![Comparación del precio normal y el precio con un descuento del 20 %](../../docs/rentabilidad-promocion.png)

*Pantalla real · Datos de ejemplo.*

## El problema

En muchos negocios el precio se pone mirando a la competencia o sumándole "un poquito" al costo. Sin contar el arriendo, los servicios ni la comisión del datáfono o de la plataforma, se puede vender mucho y aun así perder plata.

## Qué hace

- Suma los costos de cada unidad y reparte los costos fijos del mes entre las unidades que se venden.
- Tiene dos modos: **quiero este margen** (dice el precio) y **ya tengo un precio** (dice el margen real).
- Descuenta la comisión por venta, que se cobra sobre el precio y no sobre el costo.
- Calcula el punto de equilibrio: cuántas unidades hay que vender al mes para no perder.
- Muestra en una barra en qué se va cada venta: costos, fijos, comisión y ganancia.
- Avisa cuando el precio deja pérdida o cuando el margen pedido es imposible.
- Compara el precio normal con el de una promoción y calcula cuántas unidades se necesitan para igualar la ganancia mensual.
- Con **Imprimir o PDF**, saca una hoja carta con las entradas, el precio, el margen, el punto de equilibrio y la promoción si tiene descuento.

## Promoción

1. Calcula un precio sugerido en **Quiero este margen** o ingresa tu precio en **Ya tengo un precio**.
2. Abre **Promoción** y escribe un descuento de 0 a 99 %. Los atajos **2 x 1** y **3 x 2** usan el descuento equivalente por unidad, 50 % y 33,33 %.
3. Compara el precio, el margen y la ganancia por unidad. Si indicaste cuántas unidades vendes al mes, también verás cuánto queda vendiendo esas mismas unidades y cuántas necesitarías para igualar la ganancia normal.

Por ejemplo, con un precio de $25.000, costo variable de $15.000, costos fijos de $300.000, 100 unidades al mes y comisión del 3 %, un descuento del 20 % deja $140.000 al mes con las mismas ventas. La meta para igualar la ganancia de $625.000 es 211 unidades al mes. Si el precio en promoción apenas cubre o queda por debajo del costo variable y la comisión, la herramienta avisa y omite la meta.

## Tu marca

La hoja usa la marca que guardaste en [Cotizador](../cotizador), [Propuesta de servicios](../propuesta) o [Diagnóstico de pérdidas](../diagnostico). Desde **Tu marca** también puedes subir o quitar el logo, cambiar el nombre, el NIT, el sitio y el contacto, y elegir si aparece «Hecho con H&J Open».

Desde **Tu marca** puedes descargar o cargar tu archivo y elegir el paquete **Esencial**, **Temporada** o **Navidad** (los dos últimos, hasta el 6 de enero de 2027). Revisa el encabezado en la vista de impresión antes de guardar el PDF. [Ver los pasos en Tu marca.](../cotizador/README.md#tu-marca)

## Cómo está hecho

| Archivo | Qué tiene |
|---|---|
| `Rentabilidad.tsx` | El formulario, los indicadores y la barra. |
| `Promocion.tsx` | El descuento y la comparación con el precio normal. |
| `calculo.ts` | Costo por unidad, precio, margen, punto de equilibrio y promoción. |
| `modelo.ts` | La forma del análisis y cómo se valida lo guardado. |
| `*.test.ts` | Pruebas de los dos archivos de lógica. |

## Decisiones

- **El margen es sobre el precio de venta.** Con costo de 15.000 y margen de 25 %, el precio no es 15.000 × 1,25. Es 15.000 ÷ (1 − 0,25 − comisión), porque el margen y la comisión salen del precio. Es el error más común al poner precios.
- **Un margen imposible se dice, no se calcula.** Si el margen más la comisión llegan a 100 %, la fórmula divide por cero. La versión anterior mostraba `Infinity`; ahora aparece un aviso que explica por qué no se puede.
- **El punto de equilibrio se redondea hacia arriba.** No se venden 35,9 unidades: con 35 todavía se pierde.
- **Si cada venta deja pérdida, no hay punto de equilibrio.** Se muestra así en vez de un número negativo.

## Ideas para después

- Comparar dos o tres precios lado a lado.
- Guardar varios productos.
