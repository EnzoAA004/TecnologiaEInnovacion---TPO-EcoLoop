# EcoLoop

MVP académico de envases reutilizables para cafeterías.

**Un comercio entrega un envase y cualquier comercio de la red puede recibirlo. El QR permite registrar cada movimiento.**

## La pantalla del comercio

Dos acciones:

- **Entregar envase**: identificar el QR o código y confirmar la salida.
- **Recibir devolución**: identificar el envase y confirmar su vuelta.

Las acciones están a la izquierda, con los últimos movimientos debajo. A la derecha se muestra el inventario del comercio: código, estado y fecha del último movimiento. Se puede filtrar por disponibles, no disponibles, prestados o fuera de uso.

El comercio, las acciones y las cantidades se agrupan en una tarjeta principal. Inventario y últimos movimientos empiezan comprimidos y se pueden expandir de forma independiente.

Toda la operación la realiza el comercio. El cliente solo recibe o devuelve el vaso. El QR contiene el código del envase y lo escanea el personal; no hay una versión para consumidores.

## Ejecutar

Requisitos: Node.js 20 o superior y npm.

```bash
npm install
cp .env.example .env
npm run db:generate
npm run db:reset-demo
npm run dev -- --webpack
```

Copiar `.env.example` solo si no existe un archivo `.env` propio.

Variables de desarrollo:

```dotenv
DATABASE_URL="file:./dev.db"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

`db:reset-demo` reemplaza los datos de la base local de demostración. Carga 3 cafeterías ficticias y 10 envases. ECO-001 empieza disponible en Palermo, con 7 reutilizaciones respaldadas por su historial.

## Abrir

- `/`: explicación breve y acceso al comercio.
- `/dashboard?location=palermo`: pantalla de trabajo.
- `/demo`: guía de presentación en tres pasos.
- `/admin`: resumen opcional de la red.

## Presentar

Seguir [la demo en tres pasos](docs/DEMO_RUNBOOK.md): entregar ECO-001 en Palermo, devolverlo en Belgrano y comprobar que puede volver a usarse.

Los QR nuevos contienen el código (por ejemplo, `ECO-001`), sin depender de un dominio. El lector también acepta etiquetas antiguas con URL. Para usar la operación del comercio en un celular, acceder a una dirección disponible desde ese dispositivo. La cámara en el navegador puede requerir HTTPS; siempre se puede escribir el código.

## Verificar

```bash
npm run lint
npm run test
npm run test:flows
npm run build -- --webpack
```

La prueba de flujo usa una base temporal separada. Comprueba entrega, devolución cruzada, stock y rechazo de duplicados.

Si otra ejecución bloquea `.next`, se puede usar la variable de entorno `NEXT_DIST_DIR=.next-demo`. Mantener el mismo valor al compilar e iniciar esa ejecución.

## Alcance

Next.js, TypeScript, Tailwind, Prisma y SQLite local. Los cambios de estado y los movimientos se guardan en transacciones.

Es un prototipo de demostración: acceso sin autenticación, comercios ficticios y proceso de higienización a cargo del comercio. La demo no verifica el lavado. Pagos, depósitos, cuentas de consumidores y notificaciones quedan para una validación posterior.

El piloto propuesto con 3 cafeterías y 100 envases todavía debe validar devolución, pérdidas, fricción operativa y continuidad comercial.
