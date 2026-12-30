# Seguridad

Si encuentras una falla de seguridad en H&J Open, escribe a **juanjosevasquez1313@gmail.com** con el asunto "Seguridad H&J Open". No abras un issue público: así hay tiempo de arreglarla antes de que alguien la use.

Cuenta:

- La dirección o la herramienta donde pasa.
- Los pasos para verla, y una captura si ayuda.
- Qué se podría hacer con ella.

Prueba solo con datos inventados y en tu propio navegador. No sobrecargues el sitio ni intentes entrar a cuentas o equipos de otras personas.

## Qué se cuida

- Lo que se escribe en las herramientas se guarda en el navegador de cada persona. No hay cuentas ni servidor propio que reciba esos datos.
- `vercel.json` dice qué puede correr y a dónde se puede conectar el sitio. `src/cabeceras.test.ts` y `e2e/politicas.spec.ts` lo vigilan.
