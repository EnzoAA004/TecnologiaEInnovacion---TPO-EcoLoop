# Prompt maestro para Codex / Claude — EcoLoop MVP

Trabajá sobre este repositorio y construí el MVP de EcoLoop según `docs/MVP_SPEC.md`.

## Contexto

EcoLoop es un proyecto académico de Tecnología e Innovación. Simula una red de envases reutilizables para cafeterías de CABA. Cada envase tiene un QR único. El comercio registra entrega y devolución, mientras que el sistema mantiene trazabilidad, estado, stock y métricas.

El objetivo es que el producto parezca una implementación real durante una demo, aunque sea un MVP académico.

## Objetivo técnico

Construir una aplicación web responsive, mobile-first, funcional y demostrable de punta a punta.

## Stack preferido

Usar, salvo razón técnica fuerte en contrario:
- Next.js
- TypeScript
- Tailwind CSS
- Prisma + SQLite para desarrollo local
- generación de QR
- lector QR desde cámara del navegador con ingreso manual como fallback

Si el entorno del repositorio ya contiene otra base técnica coherente, respetarla y justificar cualquier cambio importante.

## Reglas

1. Antes de programar, leer completo `docs/MVP_SPEC.md`.
2. No agregar IA, blockchain, IoT ni funcionalidades fuera del alcance.
3. Priorizar demo estable por encima de arquitectura compleja.
4. El consumidor no debe necesitar cuenta.
5. Debe existir una forma manual de ingresar el código del envase si la cámara falla.
6. No usar datos personales reales.
7. Los comercios demo deben estar claramente tratados como datos de demostración.
8. La UI debe ser clara, moderna y apta para una presentación universitaria.
9. No dejar botones críticos sin funcionamiento.
10. Agregar manejo simple de errores: QR inválido, envase ya en circulación, devolución de envase disponible, etc.

## Flujo de aceptación obligatorio

La demo debe permitir:

1. Abrir el dashboard de `Eco Café Palermo`.
2. Entregar `ECO-001`.
3. Ver que cambia de `DISPONIBLE` a `EN_CIRCULACION`.
4. Abrir la vista pública `/envase/ECO-001`.
5. Ver puntos de devolución.
6. Cambiar al comercio `Eco Café Belgrano`.
7. Registrar allí la devolución de `ECO-001`.
8. Ver que el envase vuelve a estar disponible.
9. Ver que aumenta `reuseCount`.
10. Ver las métricas actualizadas.

## Entregables esperados

- aplicación funcional;
- seed de datos demo;
- README con instrucciones de instalación y ejecución;
- variables de entorno documentadas si existen;
- QR imprimibles para `ECO-001` a `ECO-005` o una pantalla para generarlos;
- diseño responsive;
- sin errores de TypeScript/lint/build.

## Forma de trabajo

Implementar por etapas pequeñas y verificables:

### Etapa 1
Inicializar proyecto y estructura. Implementar landing y dashboard con datos demo.

### Etapa 2
Agregar modelo de datos, seed y persistencia.

### Etapa 3
Implementar entrega y devolución con validaciones de estado.

### Etapa 4
Implementar vista pública del consumidor y puntos de devolución.

### Etapa 5
Agregar generación/lectura de QR.

### Etapa 6
Pulir UI, responsive, estados de error y recorrido completo de demo.

Después de cada etapa:
- ejecutar tests disponibles;
- ejecutar lint;
- ejecutar build;
- corregir errores antes de continuar.

## Primera tarea

Empezá inspeccionando el repositorio y `docs/MVP_SPEC.md`. Luego implementá la **Etapa 1**. No intentes construir todo de una sola vez. Al terminar, resumí los archivos modificados, decisiones tomadas y cómo probar localmente lo realizado.
