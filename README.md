# SNL's Bakery · página del catálogo

**En línea:** https://lobby9000.github.io/snl-bakery/

Página estática con el catálogo navideño de Sundae, Nimue & Lana's Bakery. Muestra la sala con el árbol en 3D (cada adorno es una galleta low poly del catálogo: si la tocan se cae y Nimue la saca de la pantalla), el catálogo completo con Santa Lab, la caja De todo un poco que arma el cliente, el calendario de adviento El Saco de Santa, un calendario de entregas y un carrito que arma el pedido y lo abre en WhatsApp. No cobra en línea: los pagos siguen siendo en efectivo o por transferencia, con un anticipo mínimo de 70%.

## Qué hay en la carpeta

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página. Casi nunca hay que tocarla. |
| `catalogo.js` | **Lo que sí se edita**: productos, precios, opciones, fotos, calendario, anticipo, formas de pago, entregas, WhatsApp y los gatos. |
| `css/estilos.css` | Colores, tipografías y acomodo. |
| `js/sitio.js` | Catálogo, caja surtida, calendario, carrito y mensaje de WhatsApp. |
| `js/escena.js` | La sala en 3D (árbol, focos, tren, chimenea, ventana y gatos). |
| `vendor/three.module.min.js` | three.js 0.170.0, la librería del 3D (licencia MIT en `vendor/THREE-LICENSE.txt`). |
| `img/` | Aquí van las fotos o carteles de cada galleta y el ícono de la pestaña. El logo de línea fina está en `logo.svg` (tarjeta de bienvenida) y en `logo-chico.svg`, con trazos más gruesos para la barra de arriba. Las versiones `-oscuro` tienen las líneas claras y la página las usa sola cuando el teléfono está en modo oscuro. `logo-og.png` es la imagen que sale cuando comparten el link por WhatsApp o redes. |

## Cambiar precios, textos o fotos

Todo vive en `catalogo.js`. Cada producto tiene `precio` (en bolsa), `piezas`, `descripcion` y `color` (el color de su etiqueta y de algunas galletas del árbol). Además:

- `caja`: lo que suma si la quieren en caja de regalo. Si no lo tiene, solo se vende en bolsa.
- `soloCaja: true`: solo se vende en su caja, sin opción de bolsa (como El Saco de Santa). La tarjeta dice "piezas en caja".
- `opciones`: lo que elige el cliente, como la masa o el relleno de las thumbprint, con lo que suma cada opción (`extra`).
- `lab: true`: sale en la sección Santa Lab y su galleta cuelga un poco más chica en el árbol.
- `fondo`: el fondo de su póster detrás de la foto recortada (por ejemplo `img/fondos/nevado.jpg`). Sin fondo va el crema.
- `icono`: qué galleta se dibuja en el árbol y en la etiqueta cuando no hay foto (hombre, kit, redonda, linzer, chispas, caja, saco, thumb, espiral, oso, malvavisco).
- `pieza`: precio por galleta dentro de De todo un poco, la caja que arma el cliente. Esa caja tiene `arma` con el mínimo, el máximo y la caja de muestra. Las de Santa Lab también pueden entrar.
- Los productos pausados en la workstation no salen en el catálogo hasta que los vuelvan a prender.

En `negocio.calendario` están los días para hornear (`minDias`), el último día con entregas (`hasta`), los días llenos (`llenos`), los días sin entregas (`sinEntrega`), los días sin pedidos (`sinPedidos`) y las excepciones (por ejemplo, entregar el 23 con pedidos hasta el 21). `negocio.anticipoMin` es el porcentaje mínimo para apartar. El calendario usa la hora de la Ciudad de México.

Para poner la foto o el cartel de una galleta:

1. Si es una foto completa, expórtala en vertical 4:5, por ejemplo 1080 × 1350 px, en `.jpg` y de menos de 300 KB.
2. Si es la galleta recortada sobre fondo transparente, guárdala en `.webp` o `.png`: la página la centra sobre el fondo crema con una sombra suave. Así están las de jengibre, danesas, linzer, favoritas, grinch y snickerdoodle.
3. Guárdala en `img/` con un nombre sin espacios ni acentos, como `img/jengibre-royal.webp`.
4. En `catalogo.js`, escribe la ruta en el campo `imagen` de ese producto: `imagen: "img/jengibre-royal.webp"`.

Mientras `imagen` esté vacío, la página dibuja una etiqueta provisional con el color de la galleta.

Los gatos usan `negocio.gatos`: `pose` (echada, jugando o camaron), `escala`, `patron` (bicolor, punto o calico) y sus colores (`pelaje`, `panza`, `rayas`, `puntos`, `manchas`, `ojos`, `orejas`). Cambian en el 3D y en el cuadrito sobre la chimenea.

La workstation también lo genera con los precios que tengan ahí. En la pestaña **Costos y precios**, el botón *Copiar catálogo para la página* copia el archivo completo. Luego, en GitHub, abre `catalogo.js`, toca el lápiz para editarlo, borra todo, pega y guarda con *Commit changes*. Si el copiado no funciona en tu teléfono, usa *Descargar como texto* y pega ese contenido.

## Publicarla en GitHub Pages

1. En GitHub, crea un repositorio público, por ejemplo `snl-bakery`.
2. Sube todo el contenido de esta carpeta a la raíz del repositorio, con las carpetas `css`, `js`, `vendor` e `img` tal cual.
3. Entra a **Settings → Pages**. En *Build and deployment* elige *Deploy from a branch*, la rama `main` y la carpeta `/ (root)`. Guarda.
4. En uno o dos minutos la página queda en `https://lobby9000.github.io/snl-bakery/`.

Cada vez que subas un cambio a `main`, la página se actualiza sola. Si después compran un dominio propio, se configura en esa misma pantalla.

## Probarla en la compu

Por seguridad, el navegador no carga el 3D si abres `index.html` con doble clic. Abre una terminal en esta carpeta y corre:

```
python3 -m http.server 8000
```

Luego entra a `http://localhost:8000`.

## Detalles que ya resuelve

- En celular la escena se reacomoda en vertical y las tarjetas del catálogo se vuelven compactas.
- La cámara se encuadra sola en cualquier tamaño de pantalla: el árbol con su estrella y los tres gatos siempre caben completos, sin quedar debajo del recuadro de texto, y gira alrededor del árbol de modo que Lana se vea junto a la chimenea.
- Si el teléfono no tiene 3D, la página se ve completa sin la escena. Si la persona pidió reducir animaciones en su sistema, la sala se queda quieta.
- La animación se pausa cuando la escena no está en pantalla, para no gastar batería.
- El carrito se guarda en el navegador de quien visita, así que no se pierde si recarga la página.
- El botón de WhatsApp no se activa hasta que eligen el día de entrega.
- No usa cookies, rastreadores ni servidores propios. Las tipografías vienen de Google Fonts.
