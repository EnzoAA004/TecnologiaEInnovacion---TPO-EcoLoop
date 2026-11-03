# EcoLoop — Demo en tres pasos

## Qué decir

“EcoLoop permite entregar un envase en una cafetería y devolverlo en otra. Con un QR, cada comercio sabe qué envases tiene y cuáles están prestados.”

## Preparación

1. Crear `.env` a partir de `.env.example` si todavía no existe.
2. Ejecutar `npm run db:generate` y `npm run db:reset-demo`.
3. Iniciar con `npm run dev -- --webpack`.
4. Abrir `http://localhost:3000/dashboard?location=palermo`.

El reinicio reemplaza los datos de demostración. ECO-001 empieza disponible en Palermo con 7 reutilizaciones.

## Mostrar el circuito

### 1. Entregar

En Palermo: **Entregar envase → escribir ECO-001 → Continuar → Confirmar entrega**.

El envase queda prestado. Volver al comercio.

### 2. Devolver en otro local

Abrir **Cambiar comercio** y elegir **Eco Cafe Belgrano**.

Elegir **Recibir devolución → escribir ECO-001 → Continuar → Confirmar devolución**.

### 3. Volver a usar

Volver al comercio. ECO-001 aparece disponible en la tabla de la derecha. Probar el filtro **Disponibles**. Debajo de las acciones se ve la recepción con su fecha y hora.

Si hace falta demostrar la trazabilidad, tocar su código: aparece la entrega desde Palermo, la devolución en Belgrano y el contador en 8 reutilizaciones.

## Dos comercios en vivo

Desde `/demo` se puede abrir Belgrano en una segunda pestaña. El sistema actualiza el panel al volver a enfocar la pestaña. Ambas pantallas corresponden al personal de comercios; no hay una pantalla para el cliente.

## QR del envase (opcional)

Tocar el código en la tabla y elegir **Mostrar QR**. Esa etiqueta se puede imprimir y el personal la escanea al entregar o recibir el vaso. El cliente no tiene que operar el sistema.

El QR nuevo contiene directamente `ECO-001`. No requiere cambiar o imprimir etiquetas al cambiar el dominio. El lector sigue aceptando los QR anteriores con URL.

Para operar el comercio desde otro dispositivo, abrir la dirección de la computadora accesible desde la misma red. `localhost` solo funciona en la computadora de la demo.

- Misma red: configurar `NEXT_PUBLIC_APP_URL="http://IP_LOCAL:3000"` e iniciar con `npm run dev -- --webpack --hostname 0.0.0.0`.
- Cámara dentro del navegador: puede requerir HTTPS. El ingreso por código siempre está disponible.

## Alcance para explicar si preguntan

Son 3 comercios ficticios y 10 envases. La demo prueba el registro de entregas y devoluciones entre comercios. El lavado es una responsabilidad física del comercio antes de cada nuevo uso; el prototipo no lo verifica. La adopción comercial se evaluaría en un piloto real.

La guía visual está en `/demo`. El resumen de la red es material de apoyo en `/admin`.
