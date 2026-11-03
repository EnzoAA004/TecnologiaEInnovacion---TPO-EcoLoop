# EcoLoop — Revisión y cierre del MVP académico

Fecha: 3 de noviembre de 2026.

## Ajuste de panel por comercio

La versión vigente muestra acciones y actividad reciente a la izquierda, e inventario filtrable a la derecha. Cada fila tiene el código, el estado y el último movimiento fechado. Los préstamos abiertos permanecen en el panel del local de salida; al devolverlos en otro comercio pasan al inventario del receptor.

Por decisión del usuario, el consumidor no opera el sistema. Se retiró su pantalla del recorrido y la ruta anterior redirige al inicio. Los QR nuevos contienen el código del envase y son leídos por el comercio. La segunda pestaña de la presentación corresponde a otro comercio. Las descripciones anteriores de vistas de consumidor en este documento son históricas.

## Reestructuración para una operación simple

La interfaz se redujo a pedido del usuario: la pantalla del comercio prioriza **Entregar envase** y **Recibir devolución**. Solo se muestran disponibles y prestados; el inventario se abre bajo demanda. Las operaciones comparten un mismo recorrido: identificar → confirmar → listo.

La vista del consumidor muestra el estado y dónde devolverlo. La guía de presentación tiene tres pasos. El resumen de red y los historiales son material de consulta secundario. Los indicadores de piloto descritos más abajo siguen disponibles en la lógica de datos, pero se retiraron de las pantallas para reducir información durante la atención y la exposición.

Se unificaron las dos pantallas de operación y se corrigió el inicio del lector: el video está montado antes de pedir acceso a la cámara, y las lecturas pendientes se detienen al cerrar o salir. El lavado sigue siendo una responsabilidad del comercio antes del próximo uso.

## Alcance de la entrega

Prototipo funcional para explicar el circuito B2B2C: la cafetería opera, el consumidor consulta sin registro y EcoLoop muestra la red. Los documentos del producto distinguen factibilidad técnica de adopción comercial. Esta entrega demuestra el proceso con comercios ficticios; el piloto de 3 cafeterías y 100 envases sigue siendo una propuesta de validación.

## Comparación con la propuesta

| Capacidad | Resultado |
| --- | --- |
| Identidad digital por QR único | QR gráfico, URL pública y etiqueta imprimible |
| Entrega y devolución cruzada | Cambios persistentes y movimientos en transacciones SQLite |
| Consulta sin app obligatoria | Estado y puntos de devolución en `/envase/ECO-001` |
| Stock del comercio | Disponibles y no disponibles presentes; préstamos abiertos atribuidos al local de salida |
| Trazabilidad de cada envase | Pasaporte con historial completo en `/dashboard/envases/ECO-001` |
| Visión de la red | Panel `/admin` con stock, comercios, préstamos y métricas |
| Demo explicable | Recorrido `/demo` y runbook de exposición |
| Datos coherentes | 3 comercios, 10 envases y 55 ciclos completos respaldados por movimientos |
| Validación comercial | Pendiente del piloto real |

## Problemas corregidos

- Un envase entregado quedaba sin ubicación y desaparecía del cálculo de circulación del comercio. Ahora el préstamo abierto conserva el local de origen a partir de su movimiento de entrega.
- El retorno local dividía devoluciones recibidas por entregas emitidas. En una red interoperable son poblaciones diferentes. Ahora cada devolución cierra la entrega anterior del mismo envase, aunque ocurra en otro local.
- Había devoluciones históricas sin entrega previa y contadores de reutilización sin todos sus movimientos. El seed reconstruye los ciclos completos y deja las fechas relativas al día de preparación.
- Se agregaron confirmaciones con estado de espera, bloqueo de acciones incompatibles con el estado visible y rechazo de operaciones en comercios inactivos.
- El linter y TypeScript incluían otras copias de trabajo bajo `.claude`. Se excluyeron esos directorios.
- La landing lee datos por solicitud para evitar un resumen de stock congelado durante la compilación.

## Definición de métricas

- **Retorno acumulado:** préstamos devueltos / entregas registradas. La devolución se atribuye al comercio de salida, independientemente del receptor.
- **Retorno dentro de 7 días:** entregas devueltas en hasta 7 días / entregas que tienen al menos 7 días de seguimiento. Se excluyen las entregas recientes para no penalizar préstamos que todavía no completaron su ventana de observación.
- **Pendientes hace más de 7 días:** préstamos abiertos que superan ese tiempo. No equivale a pérdida confirmada.
- **Devoluciones de hoy:** recibidas en el comercio durante el día calendario de Buenos Aires.
- **Reutilizaciones:** ciclos completados. No representa una evaluación ambiental ni una certificación sanitaria.

El 70% a 7 días es un umbral experimental interno del trabajo, no un estándar de mercado. Las cifras que muestra la app provienen de datos ficticios.

## Simplificaciones para explicar al profesor

El acceso por comercio y el panel de red son públicos en modo demo. La devolución vuelve a habilitar el envase; la higienización física previa al siguiente uso queda a cargo del comercio y no se verifica en el software. No hay vínculo entre consumidores y préstamos, pagos, depósitos reales ni notificaciones. SQLite conserva la información localmente; un despliegue multiusuario requeriría resolver persistencia y control de acceso.

No hace falta agregar esas funciones para explicar este MVP. Para pasar a un piloto real conviene definir higiene y responsabilidades, medir el tiempo en caja, validar incentivos de devolución y entrevistar a comercios sobre continuidad y disposición a pagar.

## Comprobaciones reproducibles

```bash
npm run test
npm run test:flows
npm run lint
npm run build -- --webpack
```

La prueba de flujo usa su propia base temporal y comprueba entrega, circulación, devolución cruzada, stock, métricas, duplicados y comercios inactivos. No modifica la base de la demo. La cámara y la impresión física se deben ensayar con los dispositivos de la exposición.

Resultado de esta revisión: 10 pruebas unitarias aprobadas, prueba de flujo con SQLite aprobada, lint y TypeScript sin errores y compilación de producción con Webpack aprobada. También se recorrió en el navegador la entrega de ECO-001 desde Palermo, su consulta pública y la devolución en Belgrano. Después se restablecieron los datos para iniciar la presentación desde Palermo.
