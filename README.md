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

Etapa 1 implementada:

- proyecto inicializado con Next.js, TypeScript y Tailwind CSS;
- landing publica con explicacion del circuito, puntos de devolucion y acceso demo;
- dashboard de comercio con datos demo para Palermo, Belgrano y Microcentro;
- metricas basicas, stock por local y movimientos recientes usando datos mock.

Las etapas siguientes agregaran persistencia, entrega/devolucion real, vista publica de envase y QR.

## Requisitos

- Node.js 20 o superior.
- npm.

## Instalacion y ejecucion local

```bash
npm install
npm run dev
```

Luego abrir:

- `http://localhost:3000` para la landing;
- `http://localhost:3000/dashboard?location=palermo` para el dashboard de Eco Cafe Palermo;
- `http://localhost:3000/dashboard?location=belgrano` para cambiar al comercio de Belgrano.

## Verificacion

```bash
npm run lint
npm run build
```

## Variables de entorno

Etapa 1 no requiere variables de entorno.
