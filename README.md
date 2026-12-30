# Adiós año viejo

Página web para decorar una piñata del año viejo, romperla a palazos (entre 5 y 8, al azar) y compartir un video corto de feliz año nuevo. Creado por Creativedition y Navi.

- No pide registro ni tiene servidor: el diseño, las capturas y el último video se guardan en el celular de cada quien.
- Es una página sin paso de compilación: basta con servir esta carpeta, en la raíz o en cualquier ruta.
- Los años y la temporada salen de `js/anio.js`: se abre el 1 de diciembre, el último día es el 6 de enero y los números cambian solos. Para probar otra fecha: `?fecha=2027-12-20`.
- Las figuras están en `js/figuras.js`; ahí dice cómo agregar otra.
- La música son arreglos propios, hechos por código, de melodías de dominio público (Auld Lang Syne, Danubio azul, Nos Galan, Jingle Bells y We Wish You a Merry Christmas), más dos piezas originales (Cumbia de las doce y Polka del adiós).
- Al publicar cambios: subir los `?v=` y el número de `sw.js`. Si la página se muda, cambiar `og:image` en `index.html`.

De terceros: Mediabunny y su codificador AAC (`vendor/`, con sus licencias) y las letras Chicle y Rubik (`fuentes/`, licencia OFL).
