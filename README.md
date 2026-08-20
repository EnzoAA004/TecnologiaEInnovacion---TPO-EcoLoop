# EcoLoop — TPO Tecnología e Innovación

EcoLoop es un MVP académico que simula un sistema de envases reutilizables para cafeterías de CABA mediante códigos QR únicos y una plataforma web de trazabilidad.

## Objetivo del MVP

Simular el funcionamiento de EcoLoop como si estuviera implementado en una cafetería real, validando el flujo crítico de entrega y devolución de envases sin construir todavía una infraestructura productiva completa.

## Usuarios

- **Comercio / barista:** registra entregas y devoluciones, consulta stock y métricas.
- **Consumidor:** recibe un envase reutilizable y puede consultar su estado y puntos de devolución sin instalar una app.
- **Administrador EcoLoop:** visualiza comercios, envases y métricas globales del sistema.

## Flujo mínimo

1. El comercio selecciona o escanea un envase con QR único.
2. Registra una entrega a un consumidor.
3. El envase pasa a estado `EN_CIRCULACION`.
4. El consumidor puede consultar el estado del envase y locales adheridos.
5. Un comercio adherido registra la devolución.
6. El envase vuelve a estado `DISPONIBLE`.
7. El dashboard actualiza stock, devoluciones y reutilizaciones.

## Alcance académico

El MVP debe ser navegable y demostrable. Puede utilizar datos simulados o una base de datos liviana, siempre que la experiencia represente de forma convincente el funcionamiento real de EcoLoop.

No forma parte del MVP inicial:

- fabricación de envases;
- planta de lavado;
- logística integral;
- pagos reales;
- autenticación compleja;
- integraciones con POS;
- hardware especializado.

La especificación funcional detallada está en [`docs/MVP_SPEC.md`](docs/MVP_SPEC.md).

## Estado actual

Etapa 3 implementada:

- proyecto Next.js con TypeScript y Tailwind CSS;
- landing publica con explicacion del circuito, puntos de devolucion y acceso demo;
- persistencia local con Prisma ORM y SQLite;
- seed demo idempotente con Palermo, Belgrano, Recoleta, 10 envases y movimientos historicos;
- dashboard de comercio conectado a la base de datos real;
- entrega real de envases disponibles desde el comercio actual;
- recepcion real de devoluciones en cualquier comercio adherido;
- movimientos `HANDED_OUT` y `RETURNED` registrados atomicamente junto con el cambio de estado;
- metricas por comercio y globales calculadas desde envases y movimientos persistidos;
- actividad reciente por comercio en el dashboard.

Las etapas siguientes agregaran vista publica completa del consumidor, QR grafico y lectura por camara.

## Requisitos

- Node.js 20 o superior.
- npm.

## Instalacion y ejecucion local

```bash
npm install
npm run db:migrate -- --name init
npm run db:seed
npm run dev
```

Luego abrir:

- `http://localhost:3000` para la landing;
- `http://localhost:3000/dashboard?location=palermo` para el dashboard de Eco Cafe Palermo;
- `http://localhost:3000/dashboard?location=belgrano` para cambiar al comercio de Belgrano.
- `http://localhost:3000/dashboard?location=recoleta` para cambiar al comercio de Recoleta.

## Base de datos local

La app usa SQLite mediante Prisma. La URL local esta documentada en `.env.example`:

```bash
DATABASE_URL="file:./dev.db"
```

Comandos utiles:

```bash
npm run db:generate
npm run db:migrate -- --name init
npm run db:seed
npm run db:reset-demo
```

El comando `npm run db:reset-demo` aplica migraciones pendientes y vuelve a cargar datos demo deterministas. Esta pensado solo para desarrollo local con `DATABASE_URL="file:./dev.db"` y el seed aborta si la URL no apunta a `dev.db`.

Despues del reset demo:

- hay 3 comercios activos;
- hay 10 envases;
- los movimientos historicos vuelven al estado inicial;
- `ECO-001` queda `AVAILABLE` en Eco Cafe Palermo con `reuseCount` 7.

## Flujo demo Etapa 3

1. Abrir `http://localhost:3000/dashboard?location=palermo`.
2. Entrar en **Entregar envase**.
3. Ingresar `ECO-001` como codigo escaneado manualmente.
4. Confirmar la entrega.
5. `ECO-001` queda `IN_CIRCULATION`, sin ubicacion actual, con un movimiento `HANDED_OUT` desde Palermo.
6. Abrir `http://localhost:3000/dashboard?location=belgrano`.
7. Entrar en **Recibir devolucion**.
8. Ingresar `ECO-001` y confirmar.
9. `ECO-001` queda `AVAILABLE` en Eco Cafe Belgrano, `reuseCount` sube a 8 y se registra un movimiento `RETURNED` hacia Belgrano.

Las pantallas muestran mensajes claros para codigo inexistente, entrega duplicada, devolucion duplicada, envase no disponible y envase disponible en otro comercio.

## Verificacion

```bash
npm run lint
npm run build
```

## Variables de entorno

Crear `.env` a partir de `.env.example`:

```bash
DATABASE_URL="file:./dev.db"
```
