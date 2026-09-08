# THE DEhRON — sitio web

Sitio estático. No necesita compilación ni dependencias: se sube la carpeta tal cual
a cualquier hosting (Netlify, Vercel, GitHub Pages, un FTP normal) y funciona.

## Estructura

```
.
├── index.html              Pantalla de entrada. Restaura la señal y pasa al podcast.
├── podcast.html            Voces del Dehron. Página principal de episodios.
├── archivo.html            El escritorio de archivos. Sección secundaria.
├── voces-del-dehron.html   Redirección al antiguo nombre. No borrar (ver abajo).
├── favicon.ico             Debe estar en la raíz: los navegadores lo piden solos.
└── assets/
    ├── css/
    │   ├── base.css        Reset, tokens compartidos y utilidades. Se carga siempre.
    │   ├── entrada.css     Solo index.html
    │   ├── podcast.css     Solo podcast.html
    │   └── archivo.css     Solo archivo.html
    ├── js/
    │   ├── entrada.js
    │   ├── podcast.js
    │   └── archivo.js
    ├── img/
    │   ├── logo.png        Marca original. De aquí salen los iconos.
    │   ├── icons/          icon-16, icon-32, icon-180 (Apple)
    │   └── portadas/       podcast.jpg, 01-encuentro-unico.jpg, 02-nunca-amanecio.jpg
    └── relatos/            01-encuentro-unico.pdf, 02-nunca-amanecio.pdf, 03-pintura-al-oleo.pdf
```

## Convenciones

- **Nombres en minúscula, con guiones, sin espacios ni acentos.** Un espacio en un nombre
  de archivo obliga a escribir `%20` en el HTML y rompe en algunos servidores.
- **Los episodios van numerados** (`01-`, `02-`, `03-`) para que portadas y relatos se
  ordenen igual y se emparejen de un vistazo.
- **Un CSS y un JS por página**, más `base.css` común. Los colores de marca viven solo en
  `base.css`; cada página añade únicamente los suyos.
- **Los scripts van con `defer`**, así que se ejecutan cuando el HTML ya está leído.

## Añadir un episodio

1. Portada en `assets/img/portadas/NN-nombre.jpg`.
2. Relato en `assets/relatos/NN-nombre.pdf`.
3. Duplicar una tarjeta `.ep-card` en `podcast.html` y cambiar número, título, texto y enlaces.
4. Si va a tener ficha ampliada, añadir su entrada al objeto `DATA` de `assets/js/podcast.js`.

## Sobre voces-del-dehron.html

La página del podcast se llamaba así. Si ese enlace está compartido en algún sitio,
borrarlo daría error 404, así que el archivo se queda como redirección a `podcast.html`.
Cuando pasen unos meses y ya no reciba visitas, se puede eliminar.

## Pendiente

- `og:image`: falta la URL absoluta del dominio para que salga portada al compartir.
- Los enlaces "Escuchar" de los capítulos 02 y 03 apuntan al programa entero en Spotify,
  no al episodio concreto.
- La ficha ampliada de portadas (`.cover-modal`) está programada pero no tiene ningún
  elemento que la abra.
