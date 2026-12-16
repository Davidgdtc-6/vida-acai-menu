# Vida Açaí Bar · Menú digital

Menú interactivo mobile-first para **Vida Açaí Bar**, construido a partir del menú original en PDF (`1795648731.pdf`). Incluye una pantalla de entrada con las cuatro categorías, configuradores de producto a pantalla completa, carrito persistente con envases, nota del pedido, retiro o delivery y un pedido detallado que se envía por WhatsApp.

El alcance es solo el menú: la pantalla de entrada lleva a las categorías; no hay landing corporativa, checkout, pagos, login ni envío real de pedidos.

## Stack

- **Vite 8** + **React 19** + **TypeScript 5.9**
- CSS propio con design system basado en tokens (sin Tailwind)
- **Vitest** para la lógica de precios, carrito y mensaje de WhatsApp
- Fuentes autoalojadas: **Figtree** (sustituto de Museo Sans) y **Caveat** para el acento manuscrito

## Cómo correrlo

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`.

| Script            | Qué hace                                      |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Servidor de desarrollo con HMR                |
| `npm run build`   | Type-check (`tsc --noEmit`) + build de Vite   |
| `npm run preview` | Sirve el build de producción                  |
| `npm test`        | Ejecuta la suite de Vitest una vez            |
| `npm run test:watch` | Vitest en modo watch                       |

El build de producción queda en `dist/`.

## Estructura

```text
src/
  components/      Header, navegación, heroes, secciones, configuradores y carrito
  context/         CartContext: reducer + persistencia en localStorage
  data/            brand.ts y menu.ts (precios en centavos)
  hooks/           useDialog (foco/scroll lock), useReducedMotion
  lib/             pricing, order, cart, orderSummary, whatsapp, format, assets
  styles/          tokens, base, layout, componentes, secciones y configuradores
  types/           Tipos de menú y carrito
public/
  images/          Fotos optimizadas en WebP, logo y flor
  fonts/           Figtree y Caveat en WOFF2
  manifest.webmanifest, favicon, icono maskable, og-image, robots.txt
```

## Funcionalidad

- **Pantalla de entrada**: logo y colores de la marca con cuatro tarjetas fotográficas en grilla 2×2 (Açaí Bowls, Pan de yuca, Waffle proteico y Bebidas & Matchas). Cada tarjeta muestra la foto, el nombre, una frase corta y el CTA **Ver opciones**; no lleva insignias ni iconos superpuestos. La raíz del sitio muestra esta pantalla; los enlaces directos con hash (`#acai`, `#pan`, `#waffle`, `#bebidas`) abren la categoría correspondiente.
- **Navegación entre categorías**: debajo del encabezado de marca, una fila persistente con las cuatro categorías (Açaí Bowls, Pan de yuca, Waffles y Bebidas) permite cambiar de categoría sin volver a la entrada. La pestaña activa se marca y se mantiene visible; las cuatro se ajustan en una sola fila, con etiquetas de dos líneas en 320 px, y la fila admite desplazamiento horizontal si el espacio no alcanza. El logo vuelve a la pantalla de entrada.
- **Açaí bowl personalizable**: un solo botón **Armar mi bowl** abre el configurador; allí se eligen tamaño, ingredientes de Frutas, Toppings, Cremas y Syrups (con emoji junto a cada nombre) y cantidad. El contador visual de ingredientes incluidos y los extras aparecen dentro del paso de ingredientes, mientras que el progreso 0/4–4/4 se mantiene en el pie fijo sobre el total, la cantidad y el CTA.
- **Pan de yuca**: un solo botón **Elegir mi pan** abre el configurador con las presentaciones de 5, 8 y 10 unidades y la cantidad.
- **Waffle proteico**: la categoría tiene un solo botón **Personalizar mi waffle**. Dentro del configurador se elige normal o troceado, helado opcional (açaí o vainilla, +$1.50), cantidad y se muestran los ingredientes incluidos (“Lleva”) con emoji.
- **Bebidas**: matcha frío/caliente, matcha con frutilla, matcha con mango, smoothie, yogurt (durazno/fresa) y agua. El agua se vende a **$1.00 final, sin costo de envase** y usa una foto genérica de botella de agua.
- **Configurador unificado**: Açaí, Pan de yuca, Waffle y Bebidas comparten la misma página de marca a pantalla completa. Tiene barra superior con **Menú**, foto y resumen del producto (precio unitario y envase), pasos en tarjetas blancas, nota opcional para ese producto y un pie fijo con total, cantidad y CTA. Ya no hay modales flotantes ni hojas inferiores para personalizar.
- **Menos pasos repetidos**: en Açaí, Pan y Waffle se quitaron las tarjetas y listas intermedias que repetían la misma acción. El cliente entra directo al configurador desde el único botón principal de cada categoría.
- **Transición al pedido**: al tocar **Ver mi pedido** aparece una pantalla de marca con una bolsa de pedido animada, iconos de bowl, waffle y bebida, el texto **Armando tu pedido** y una barra de progreso determinada. Dura al menos 1.6 s y se acorta a 320 ms con `prefers-reduced-motion`; anuncia el estado con `role="status"`, bloquea el scroll de fondo y luego revela el carrito. No simula una confirmación de compra: el pedido se completa al abrir WhatsApp.
- **Envases**: cada producto muestra su precio base, el costo de envase y el total por unidad. El envase se multiplica por la cantidad y se mantiene separado de las personalizaciones.
- **Carrito**: líneas separadas por configuración y nota; las configuraciones idénticas con la misma nota se combinan y las que tienen notas distintas permanecen separadas. Incluye controles de cantidad, eliminar, editar, vaciar con confirmación, totales y persistencia.
- **Nota del pedido**: texto libre opcional (máx. 500 caracteres), editable y removible, sin impacto en el precio. Se guarda con el carrito y aparece en el resumen y en WhatsApp.
- **Nota por producto**: cada configurador termina con **+ Agregar una nota** (máx. 200 caracteres, una línea). Es opcional, editable y removible; se conserva al cambiar la cantidad o editar el producto, viaja bajo su propia línea en el carrito, el resumen y WhatsApp, y nunca se mezcla con otros productos ni con la nota del pedido.
- **Retiro o delivery**: elección antes de confirmar. Retiro no cobra envío y no pide dirección; delivery agrega **$1.50** una sola vez y solicita nombre y dirección completos (obligatorios), referencia y teléfono (opcionales). Al cambiar de modo se conservan los datos escritos y se revalida al confirmar.
- **Resumen del pedido**: productos con tamaño/variante, personalizaciones, cantidad, precio base, envase y subtotal; notas por producto debajo de cada línea; nota del pedido; forma de entrega; datos del cliente; y filas económicas de productos, personalizaciones, envases, delivery y total.
- **Pedido por WhatsApp**: genera un mensaje con saludo y el pedido desglosado por secciones, abre WhatsApp con el texto listo y vacía el carrito al volver a la web.
- **Accesibilidad**: foco atrapado en los configuradores y el carrito, `Escape` para cerrar, restauración de foco, fondo inerte, pestañas de categoría con navegación por flechas, estados anunciados y respeto por `prefers-reduced-motion`.

## Datos, precios y reglas

Todos los precios viven en `src/data/menu.ts` en **centavos** para evitar errores de coma flotante.

| Producto | Precio |
| --- | ---: |
| Açaí bowl Mediano · 9 oz · 4 ingredientes incluidos | $4.50 |
| Açaí bowl Grande · 12 oz · 5 ingredientes incluidos | $5.75 |
| Ingrediente extra (cualquier categoría) | +$0.50 |
| Pan de yuca · 5 unidades | $3.00 |
| Pan de yuca · 8 unidades | $5.00 |
| Pan de yuca · 10 unidades | $6.00 |
| Waffle protéico | $5.50 |
| Helado extra (açaí o vainilla) | +$1.50 |
| Matcha frío o caliente | $3.50 |
| Matcha con Frutilla / Matcha con Mango | $4.00 |
| Smoothie de açaí | $4.00 |
| Yogurt | $2.00 |
| Agua | $1.00 |
| Leche de almendras (matchas) | +$1.00 |

### Envases y delivery

El envase se cobra por unidad y vive en `src/data/menu.ts` junto a cada producto:

| Producto | Envase |
| --- | ---: |
| Açaí bowl Mediano / Grande | +$0.25 |
| Pan de yuca (5, 8 y 10 unidades) | +$0.25 |
| Waffle protéico | +$0.50 |
| Matchas, smoothie y yogurt | +$0.50 |
| Agua | Sin envase · $1.00 final |

- El delivery base es **$1.50** y está configurado en `src/data/brand.ts` (`deliveryFee: 150`). Se cobra **una sola vez por pedido**, solo si el cliente elige delivery.
- Para zonas de mayor distancia, cambia `deliveryFee` o ajusta el valor antes de publicar. La app no calcula zonas ni distancias: el valor se confirma por WhatsApp.
- Fórmula por línea: `(precio base + personalizaciones + envase) × cantidad`.
- Fórmula del pedido: `productos + personalizaciones + envases + delivery`.
- Los precios base del menú no se modifican: el envase se almacena aparte en cada línea (`packagingFee`) y el delivery a nivel de pedido.

- Base del bowl: **Blend + granola**.
- 30 ingredientes: 8 frutas, 12 toppings, 5 cremas y 5 syrups.
- Los precios incluyen IVA. El 10% de servicio **no** se calcula; se muestra la nota original: “Todos nuestros precios incluyen IVA. No incluyen 10% de servicio.”
- El carrito guarda una instantánea del precio unitario, pero **recalcula los precios desde el menú actual** al hidratar desde `localStorage`. La clave es `vida-acai-cart-v1` (versión `1`). Los carritos guardados antes de esta versión se hidratan sin envase y lo recalculan desde el menú; la nota, el modo de entrega y los datos del cliente usan valores por defecto seguros.
- Las configuraciones idénticas se combinan solo si también coincide su nota; la firma incluye la nota normalizada y ordena los IDs de ingredientes para que el orden de selección no importe.
- Cantidad máxima por línea: 99.

## Supuestos y datos pendientes

Estos puntos no están definidos por el menú original y se documentan para que el negocio los confirme antes de publicar:

1. **Moneda**: el menú no indica moneda. La app asume **USD** y muestra `$`.
2. **Alcance del extra**: el menú dice “Topping extra $0.50”. La app aplica +$0.50 a **cualquier ingrediente** que exceda los incluidos, en las cuatro categorías. Confirmar si aplica igual a frutas, cremas y syrups.
3. **Mínimo de ingredientes**: no se exige un mínimo. Se pueden elegir 0, los incluidos o más. Los primeros N seleccionados quedan incluidos y los posteriores se marcan como extra.
4. **Leche de almendras**: +$1.00 se aplica solo a los tres matchas. El menú no detalla si aplica a otras bebidas; confirmar.
5. **Matchas con fruta**: el menú no especifica temperatura para Matcha con Frutilla/Mango, así que solo el matcha clásico pide frío/caliente. Confirmar si las versiones con fruta también ofrecen ambas.
6. **Yogurt**: se pide elegir durazno o fresa, según las opciones del menú. Confirmar presentación y si hay más sabores.
7. **Waffle**: se ofrece normal o troceado y helado extra de açaí o vainilla por +$1.50. Confirmar si el waffle puede pedirse sin helado por defecto (la app usa “Sin helado” como opción por defecto).
8. **Agua**: no existe foto de producto en el material original; se usa una foto genérica de botella de agua (Pexels, foto 327090), recortada y optimizada en WebP. No representa una marca real.
9. **Pan de yuca**: no hay fotos por cantidad. La foto ilustra el producto; no se muestran precios por unidad derivados.
10. **WhatsApp**: el número configurado es `+593 98 510 8719`. El pedido se abre en WhatsApp mediante un enlace `wa.me`; el sitio no puede confirmar desde la web si el mensaje se envió realmente. Por eso el carrito se vacía cuando el cliente vuelve a la página después de abrir WhatsApp.
11. **10% de servicio**: no se suma al total, porque el menú no indica que sea obligatorio. Se conserva la nota original.
12. **Tipografía**: Museo Sans no es una fuente gratuita redistribuible; se sustituyó por Figtree. Caveat reemplaza el trazo manuscrito de “menú”.
13. **Texto**: “Smothie” se normalizó a “Smoothie de açaí”; se corrigieron acentos y mayúsculas. No se inventaron descripciones ni ingredientes.
14. **Envases**: los valores de envase no estaban en el menú original; se aplicaron los solicitados por el negocio y se muestran como línea secundaria, sin alterar el precio base.
15. **Delivery**: el valor base de $1.50 es configurable y no incluye cálculos por zona o distancia. Nombre y dirección son obligatorios; referencia y teléfono son opcionales. El pedido se confirma por WhatsApp.

## Fotos y marca

Las imágenes finales están en `public/images/`, optimizadas en WebP (480/960 px para tarjetas y 960/1440 px para heroes). El logo blanco transparente, la flor y los iconos se extrajeron de la identidad original.

| Uso | Archivo original |
| --- | --- |
| Açaí bowl (tarjeta) | `Fotos/V&F 156.jpg` |
| Açaí bowl (hero) | `Fotos/VYF 2026 AGOS 118.jpg` |
| Pan de yuca | `Fotos/VYF 2026 AGOS 89.jpg` |
| Waffle protéico | `Fotos/V&F 170.jpg` |
| Matcha clásico | `Fotos/VYF 2026 AGOS 110.jpg` |
| Matcha con frutilla | `Fotos/VYF 2026 AGOS 109.jpg` |
| Matcha con mango | `Fotos/V&F 181.jpg` |
| Smoothie de açaí | `Fotos/VYF 2026 AGOS 102.jpg` |
| Yogurt | `Fotos/VYF 2026 AGOS 116.jpg` |
| Agua (genérica) | Pexels foto [327090](https://www.pexels.com/photo/327090/), recortada y optimizada localmente |

La foto de agua se usa solo como ilustración genérica y sigue la licencia de Pexels. El resto de las imágenes proviene del material original del negocio.

Las cuatro tarjetas de la pantalla inicial usan ilustraciones nuevas en `public/images/landing-{acai,pan,waffle,bebidas}-{480,960}.webp`, generadas a partir de los PNG originales guardados en `Fotos/Ilustraciones landing/` (esa carpeta no se versiona).

Paleta: `#A8C0E1`, `#290D3D`, `#FFFFFF`, `#F5F1F8`.

## WhatsApp

El pedido se genera en `src/lib/orderSummary.ts` con `buildOrderSummary(lines, details)` y el enlace en `src/lib/whatsapp.ts` con `buildWhatsAppUrl(lines, details)`.

- El número está en `src/data/brand.ts` (`whatsappNumber: '593985108719'`).
- El botón **Hacer pedido por WhatsApp** es un enlace real a `https://wa.me/...` con el mensaje ya codificado. Con delivery, el clic valida nombre y dirección antes de abrir WhatsApp.
- El mensaje incluye el saludo, las líneas con cantidad, subtotal, base, envase, personalizaciones y el detalle de ingredientes; la nota de cada producto bajo su línea; la nota del pedido; la forma de entrega; los datos del cliente si es delivery; y las filas de productos, personalizaciones, envases, delivery y total.
- Al abrir WhatsApp se guarda una marca en `sessionStorage`. Cuando el cliente vuelve a la web (evento de foco, visibilidad o recarga), el carrito se vacía una sola vez, incluidos nota, modo de entrega y datos del cliente.
- No se usa la API de WhatsApp: el envío final lo confirma el cliente desde su aplicación.

## Verificación

- `npm run build` compila sin errores de TypeScript.
- `npm test`: 52 pruebas de precios, envases, delivery, validación, notas por producto, persistencia, combinación y separación de líneas, totales, agua sin envase, mensaje de WhatsApp y handoff del carrito.
- Flujo verificado en navegador a 320, 390 y escritorio: pantalla de entrada con cuatro tarjetas sin insignias, cuatro pestañas de categoría fijas con cambio directo, enlaces directos por hash, un solo punto de entrada para bowl, pan y waffle, configuradores de bowl, pan, waffle y bebidas con la misma estructura a pantalla completa, ingredientes del waffle dentro del configurador, progreso de incluidos en el pie fijo (0/4, 4/4 y extras), emojis de ingredientes, envases en todas las tarjetas, agua a $1.00 con foto genérica, transición de carga antes del pedido, notas por producto (agregar/editar/quitar y separación por línea), retiro/delivery, formulario condicional, validación de obligatorios, cambio de modo conservando datos, cantidades, delivery cobrado una vez, totales finales y persistencia. Sin overflow horizontal, sin errores de consola ni violaciones de axe en entrada, menú, bowl, waffle, bebidas, pan, configuradores y carrito.
- Personalización, edición, combinación de líneas, persistencia, enlace a WhatsApp, vaciado al volver, foco, teclado y `prefers-reduced-motion` comprobados.
- Lighthouse: **100** en accesibilidad, **100** en buenas prácticas y **100** en SEO.

## Despliegue

El sitio se publica solo en **GitHub Pages**:

**https://davidgdtc-6.github.io/vida-acai-menu/**

- El repo vive en `https://github.com/Davidgdtc-6/vida-acai-menu`.
- Cada cambio se publica en la rama **`gh-pages`**: el auto-sync compila `dist/` y la sube con un único commit (force-push), así el repo no crece con cada deploy.
- GitHub Pages sirve directo esa rama. `public/.nojekyll` evita el procesamiento de Jekyll.
- `vite.config.ts` usa `base: '/vida-acai-menu/'` para que los assets funcionen bajo el subdirectorio de Pages. Las rutas generadas por JS usan `import.meta.env.BASE_URL` (`src/lib/assets.ts`).
- La navegación entre categorías usa hash, así que no requiere rewrites del servidor.

### Auto-sync desde iCloud Drive

`scripts/auto-sync.mjs` corre como LaunchAgent (`com.vidacai.autosync`) y vigila esta carpeta:

1. Detecta cambios y espera 12 s sin ediciones.
2. Valida con `npm run build`.
3. Hace `git commit -m "Auto: actualización …"` y `git push origin main` del código.
4. Copia `dist/` a la rama `gh-pages` y la publica (force-push de un solo commit).
5. GitHub Pages actualiza el enlace público en uno o dos minutos.

El log está en `~/Library/Logs/vidacai-autosync.log`. Para forzar una sincronización manual:

```bash
node scripts/auto-sync.mjs --once
```

Para reinstalar el agente:

```bash
launchctl bootout gui/$(id -u)/com.vidacai.autosync 2>/dev/null
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.vidacai.autosync.plist
```

No se versionan `node_modules/`, `dist/`, la carpeta `Fotos/` ni los PDF, para mantener el repo liviano. Las imágenes que usa el sitio ya están optimizadas en `public/images/`.

## Fuente

- Menú original: `1795648731.pdf` (4 páginas) en la raíz del proyecto.
- Fotos originales: carpeta `Fotos/`.
- Instagram: `@vidaacai_bar` · “Comer bien me da vida.”
