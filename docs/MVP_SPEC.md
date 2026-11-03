# EcoLoop — Especificación funcional del MVP

> Prioridad de interfaz actualizada: la operación cotidiana se concentra en entregar y recibir. Métricas ampliadas, inventario e historial se consultan como información secundaria. La presentación principal sigue el recorrido entregar → devolver en otro comercio → volver a usar. Esta decisión simplifica la interfaz respecto del detalle original que sigue a continuación.

> Ajuste posterior solicitado: la única vista operativa es la del comercio. El cliente recibe o devuelve el vaso y no usa una aplicación. El inventario es visible a la derecha con filtros por estado y fecha del último movimiento; la actividad reciente está debajo de las acciones. El QR codifica el ID y lo escanea el personal. Las referencias a una vista pública del consumidor en la especificación original quedan fuera del alcance actual.

## 1. Propósito

Construir un prototipo web funcional que simule EcoLoop operando en una red pequeña de cafeterías. El objetivo académico no es desarrollar una plataforma productiva completa, sino demostrar de punta a punta el flujo de identificación, entrega, circulación, devolución y reutilización de envases mediante QR.

## 2. Roles

### Comercio / barista
Debe poder:
- iniciar sesión en modo demo;
- ver el stock de envases del local;
- buscar o escanear un QR;
- registrar una entrega;
- registrar una devolución;
- consultar historial de movimientos;
- visualizar métricas básicas.

### Consumidor
Debe poder acceder desde un QR o enlace público, sin instalar una aplicación, y:
- consultar el estado del envase;
- ver una explicación breve del sistema;
- consultar locales adheridos simulados;
- saber dónde devolverlo.

### Administrador EcoLoop
Para el MVP puede ser una vista demo que permita:
- ver comercios adheridos;
- ver cantidad total de envases;
- visualizar disponibles, en circulación y no devueltos;
- ver reutilizaciones y tasa de devolución.

## 3. Estados del envase

Usar como mínimo:

- `DISPONIBLE`
- `EN_CIRCULACION`
- `DEVUELTO_PENDIENTE_HIGIENIZACION` (opcional, si se desea representar el proceso real)
- `NO_DISPONIBLE` o `PERDIDO` (opcional para demo)

Para una primera versión simple, el circuito principal puede ser `DISPONIBLE → EN_CIRCULACION → DISPONIBLE`.

## 4. Modelo mínimo de datos

### Container
- id
- qrCode
- status
- currentLocationId
- reuseCount
- createdAt
- lastMovementAt

### Location
- id
- name
- address
- neighborhood
- active

### Movement
- id
- containerId
- type: `DELIVERY` | `RETURN`
- locationId
- timestamp

### DemoUser
- id
- name
- role
- locationId

No es necesario almacenar datos personales reales del consumidor para el MVP.

## 5. Pantallas obligatorias

### 5.1 Landing pública
Contenido:
- qué es EcoLoop;
- explicación del circuito en 3 pasos;
- botón “Consultar mi envase”;
- botón “Ver puntos de devolución”;
- acceso demo para comercio.

### 5.2 Login / acceso demo comercio
No requiere autenticación real. Puede ofrecer perfiles precargados, por ejemplo:
- Café Palermo
- Café Belgrano
- Café Microcentro

### 5.3 Dashboard del comercio
Debe mostrar:
- envases disponibles;
- envases en circulación;
- devoluciones del día;
- reutilizaciones acumuladas;
- accesos rápidos “Entregar envase” y “Recibir devolución”.

### 5.4 Entregar envase
Flujo:
1. Escanear QR con cámara o ingresar código manualmente.
2. Mostrar ID y estado actual.
3. Verificar que esté `DISPONIBLE`.
4. Confirmar entrega.
5. Cambiar estado a `EN_CIRCULACION`.
6. Mostrar confirmación.

### 5.5 Recibir devolución
Flujo:
1. Escanear QR o ingresar código.
2. Mostrar que el envase está `EN_CIRCULACION`.
3. Confirmar devolución.
4. Registrar movimiento.
5. Incrementar `reuseCount`.
6. Cambiar estado a `DISPONIBLE` o a un estado intermedio de higienización si se implementa.
7. Actualizar dashboard.

### 5.6 Detalle de envase
Mostrar:
- QR / código;
- estado;
- cantidad de reutilizaciones;
- último movimiento;
- local actual;
- historial resumido.

### 5.7 Vista pública del consumidor
Accesible mediante `/envase/{qrCode}`.
Mostrar:
- estado del envase;
- mensaje de devolución;
- locales adheridos;
- instrucciones simples;
- impacto estimado del envase, presentado como dato de demo y no como evidencia ambiental real.

### 5.8 Puntos de devolución
Para el MVP usar 3–5 cafeterías ficticias o de demostración en CABA. Mostrar nombre, barrio y dirección simulada/claramente identificada como demo si no se usan comercios reales.

### 5.9 Panel administrador
Mostrar:
- comercios activos;
- total de envases;
- disponibles;
- en circulación;
- movimientos recientes;
- tasa de devolución simulada;
- reutilizaciones acumuladas.

## 6. QR real para la demostración

Cada envase demo debe tener un QR real imprimible. El QR puede apuntar a una URL de la forma:

`https://<dominio>/envase/ECO-001`

Crear al menos cinco envases de demo:
- ECO-001
- ECO-002
- ECO-003
- ECO-004
- ECO-005

Durante la exposición se puede imprimir o mostrar en otro dispositivo uno de estos QR y simular el circuito completo.

## 7. Datos demo iniciales

### Comercios
- Eco Café Palermo
- Eco Café Belgrano
- Eco Café Microcentro

### Envases
Al menos 10 envases distribuidos entre los comercios, con diferentes estados y cantidades de reutilización para que el dashboard tenga información visible desde el inicio.

### Historial
Generar movimientos demo suficientes para mostrar:
- entregas;
- devoluciones;
- reutilizaciones;
- movimientos recientes.

## 8. Métricas del dashboard

Mínimo:
- envases disponibles;
- envases en circulación;
- devoluciones registradas;
- reutilizaciones acumuladas;
- tasa de devolución.

Opcional:
- descartables potencialmente evitados, aclarando que es una equivalencia operacional del MVP y no un cálculo de impacto ambiental certificado.

## 9. Criterios de aceptación

El MVP se considera demostrable cuando una persona puede completar sin editar datos manualmente el siguiente recorrido:

1. Abrir el dashboard de una cafetería.
2. Seleccionar “Entregar envase”.
3. Escanear o ingresar `ECO-001`.
4. Confirmar la entrega.
5. Ver el cambio de estado a `EN_CIRCULACION`.
6. Abrir la vista pública del mismo envase.
7. Ver locales donde puede devolverlo.
8. Ingresar a otro comercio.
9. Registrar la devolución del mismo envase.
10. Verlo nuevamente disponible y comprobar que aumentó su cantidad de reutilizaciones.
11. Ver métricas actualizadas en el dashboard.

## 10. UX

Principios:
- mobile-first para las operaciones de escaneo;
- acciones principales visibles en uno o dos toques;
- interfaz limpia y simple;
- estados del envase claramente diferenciados con texto e iconos, no solo color;
- evitar formularios innecesarios;
- consumidor sin registro obligatorio en el MVP.

## 11. Arquitectura recomendada para el MVP

La implementación puede adaptarse a las herramientas elegidas por Codex/Claude. Una opción simple:

- Next.js + TypeScript
- Tailwind CSS
- base de datos SQLite o Supabase
- ORM Prisma si se usa una base relacional local
- librería de generación de QR
- cámara del navegador para lectura QR, con ingreso manual como fallback
- despliegue en Vercel

No incorporar tecnologías adicionales como IA, blockchain o IoT: no son necesarias para validar el flujo central.

## 12. Orden de desarrollo

### Fase 1 — Demo navegable
Landing, dashboard, datos mock y flujos visuales.

### Fase 2 — Persistencia
Modelo de datos y cambios reales de estado.

### Fase 3 — QR
Generación y lectura de códigos reales.

### Fase 4 — Experiencia consumidor
Vista pública y puntos de devolución.

### Fase 5 — Pulido para pitch
Datos demo coherentes, responsive, estados vacíos, manejo de errores y recorrido de exposición.

## 13. Fuera de alcance

- pagos reales;
- depósitos monetarios reales;
- usuarios consumidores persistentes;
- autenticación empresarial compleja;
- trazabilidad sanitaria certificada;
- logística física;
- lavado de envases;
- integración con POS;
- facturación;
- notificaciones reales;
- analítica avanzada.
