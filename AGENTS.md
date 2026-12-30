# H&J Open

Este repositorio reúne herramientas gratuitas para negocios y deporte que funcionan en el navegador.

## Antes de trabajar

- En el equipo de desarrollo, el contexto de H&J Company Systems está en `C:\Workspace\projects\hj-contexto`. Lee primero `ESTADO.md`.
- Lee el encargo activo y el `README.md` del repositorio. Si encuentras cambios ajenos en el directorio de trabajo, consérvalos y déjalos anotados.
- `Claude outputs/` contiene notas de trabajo y está fuera de Git. El repositorio es público. Mantén por fuera los secretos y los datos reales.

## Desarrollo y pruebas

- `npm run dev` abre el sitio local, solo en este equipo. `npm run dev:celular` lo abre a la red para probar desde el celular: solo en la wifi de la casa, y se apaga al terminar.
- `npm run check` revisa tipos, Biome, pruebas unitarias y compilación.
- `npm run e2e` prueba en Chromium el sitio compilado.
- La base visual es blanco, negro y grises. Usa los tokens de `shared/ui.css` y reserva el rojo para los errores o las pérdidas. Revisa claro y oscuro a 390, 1360 y 1440 px, contraste AA, foco visible, objetivos de 44 px y movimiento reducido.
- Crea la pantalla en `apps/<herramienta>/` con exportación por defecto. Separa las cuentas en funciones puras con pruebas, reutiliza `shared/` y agrega la ficha con carga diferida en `src/herramientas.ts`. El registro alimenta las rutas, el inicio y la barra inferior. Agrega un README con el uso y una captura.
- Valida entradas y datos al leerlos. Guarda en `localStorage` con una clave versionada y conserva la migración cuando aplique. Usa datos ficticios en pruebas y ejemplos. Mantén los datos de uso en el navegador, sin cuentas, analítica ni envíos a terceros. Usa enteros o decimales seguros para dinero.
- Las políticas viven en `src/politicas.ts` y las cabeceras de seguridad en `vercel.json`. Si una herramienta necesita conectarse a otro lugar, primero se decide con Juan y se cambian las dos.
- Las ediciones Temporada y Navidad van hasta el 6 de enero de 2027, en hora de Bogotá. La fecha vive en `shared/vigencia.ts` y se aplica al mostrar: el paquete guardado no se reescribe. Las pruebas de temporada fijan su fecha con `EN_TEMPORADA`, de `e2e/apoyo.ts`.

## Git

1. Crea una rama por tarea desde `main` o desde la punta de la tarea anterior si son parte de una tanda. Propón un PR por tarea contra `main`, en ese mismo orden.
2. Antes de implementar, ejecuta la prueba nueva y comprueba que falle por la aserción esperada. Antes de cada commit, deja en verde `npm run check` y `npm run e2e`.
3. Revisa `git --no-pager diff --stat` y el diff. Haz commits separados para código, pruebas y documentación, con mensajes en español sin tildes ni eñes y sin firmas de IA.
4. Deja los commits locales. Juan hace el push después de la revisión y la integración se hace en orden con merge commit y CI en verde.
5. Evita `git push`, `reset`, `restore`, `checkout` de archivos, `stash`, `clean`, `rebase` y `merge`. Conserva las dependencias y la configuración de `.github/`. Deja fuera del trabajo `.env`, `data/`, `backups/` y las bases reales.
6. Anota ramas, commits, pruebas, decisiones y verificación manual en `Claude outputs/`.
