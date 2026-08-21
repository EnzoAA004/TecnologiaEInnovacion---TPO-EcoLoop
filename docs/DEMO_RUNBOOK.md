# EcoLoop — Runbook de demo academica

Este runbook prepara una demo local con notebook, un QR fisico y un celular real.

## Preparacion

1. Instalar dependencias:

```bash
npm install
```

2. Crear `.env` desde `.env.example`:

```bash
DATABASE_URL="file:./dev.db"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

3. Resetear datos demo:

```bash
npm run db:reset-demo
```

4. Iniciar Next.js:

```bash
npm run dev
```

5. Abrir dashboard Palermo:

```text
http://localhost:3000/dashboard?location=palermo
```

Despues del reset, `ECO-001` queda `AVAILABLE` en Eco Cafe Palermo con 7 reutilizaciones.

## Demo principal

1. Abrir `http://localhost:3000/dashboard/qr/ECO-001`.
2. Imprimir o mostrar el QR de `ECO-001`.
3. En Palermo, abrir **Entregar envase**.
4. Presionar **Escanear QR** o ingresar `ECO-001` manualmente.
5. Revisar la previsualizacion del envase.
6. Confirmar entrega.
7. Escanear el QR fisico con la camara normal del celular.
8. Mostrar que `/envase/ECO-001` dice **Este envase esta en circulacion** y lista los puntos de devolucion.
9. Cambiar al dashboard Belgrano.
10. Abrir **Recibir devolucion**.
11. Escanear el mismo QR o ingresar `ECO-001` manualmente.
12. Confirmar devolucion.
13. Actualizar el celular.
14. Mostrar **Envase disponible**, **Eco Cafe Belgrano** y **8 reutilizaciones registradas**.

## Reset

Para repetir la demo desde cero:

```bash
npm run db:reset-demo
```

## Celular en la misma red local

1. Buscar la IP local de la notebook.
2. Configurar `.env` con esa IP:

```bash
NEXT_PUBLIC_APP_URL="http://IP_LOCAL:3000"
```

3. Iniciar Next.js escuchando en la red:

```bash
npm run dev -- --hostname 0.0.0.0 --port 3000
```

4. Generar o imprimir el QR despues de configurar esa URL.

Algunos navegadores pueden exigir HTTPS para usar la camara desde el navegador. Si la camara falla,
la pantalla de comercio mantiene ingreso manual.

## URL HTTPS temporal

Para una demo con celular y camara mas confiable, puede usarse un tunel HTTPS hacia
`http://localhost:3000`. No es dependencia obligatoria del proyecto.

Configurar:

```bash
NEXT_PUBLIC_APP_URL="https://url-temporal-del-tunel"
```

Luego iniciar la app, abrir `/dashboard/qr/ECO-001` y generar la etiqueta con esa URL.

## Advertencia sobre QR impresos

El QR impreso contiene la URL publica configurada. Si cambia `NEXT_PUBLIC_APP_URL`, los QR impresos
con la URL anterior ya no apuntan al entorno nuevo.

Para la demo final:

1. Definir la URL final.
2. Configurar `NEXT_PUBLIC_APP_URL`.
3. Iniciar la app.
4. Generar e imprimir el QR.
5. No cambiar la URL durante la demostracion.

## Impresion

Abrir:

```text
http://localhost:3000/dashboard/qr/ECO-001
```

Usar **Imprimir**. En papel queda visible solo:

- EcoLoop;
- QR grande;
- `ECO-001`;
- "Escaneame para conocer el estado y donde devolverme";
- "Envase reutilizable".

## Limitaciones conocidas

- No hay autenticacion real; es un MVP academico.
- SQLite local sigue siendo la fuente de datos.
- No hay cuentas de consumidores.
- No hay pagos, beneficios, emails, notificaciones, mapas embebidos ni Google Maps API.
- La camara depende de permisos del navegador y, en algunos casos, de contexto HTTPS.
