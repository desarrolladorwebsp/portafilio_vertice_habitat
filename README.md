# Vértice Arquitectura
Demo de arquitectura para el portafolio. Next.js, Tailwind CSS, Motion y Three.js.

Con Node 22, ejecutar `npm ci` y `npm run dev`. Para probar la versión optimizada, ejecutar `npm run build` y luego `npm start -- -p 3201 -H 127.0.0.1`. Con el servidor en marcha y Chrome instalado, ejecutar `npm test`.

El formulario envía los datos a la ruta local de demostración para validarlos. No se almacenan ni se reenvían. Las redes enlazan a las portadas de las plataformas hasta contar con perfiles reales.

La versión 4.0 se documenta en [DESIGN.md](DESIGN.md). Las tres skills del proyecto están instaladas en `.agents/skills/`. [skills-sources.json](skills-sources.json) registra el repositorio y el commit de cada una. La web no las carga en el navegador.

Para comprobar el menú, las anclas y el retorno desde una obra en los cinco anchos, ejecutar `node navigation.mjs` con el mismo servidor local.

Con el servidor en 3201, `node scroll.mjs` verifica la estabilidad del proceso y la continuidad entre arrastre, rueda, gesto vertical y teclado en Chrome.

Con el servidor local en el puerto 3201, ejecutar `node journey.mjs` para probar en Chrome la galería ampliada, el cierre independiente con Escape, el cambio de obra, la consulta contextual y la conservación de un mensaje editado. La prueba incluye la visita directa a una ficha.

## Rendimiento de la portada

La portada precarga la foto AVIF móvil con React. El contenido del primer encuadre usa subconjuntos de las familias instaladas. Las fuentes completas se solicitan al preparar la vista siguiente. Para regenerar `app/fonts.css` si cambian las letras de la portada, ajustar los caracteres de `fonts.py` y ejecutar `python3 fonts.py` con `fonttools[woff]` instalado. Los archivos generados están incluidos en el proyecto. No se necesita Python para ejecutar la web.

Para comparar con la línea base, usar la compilación optimizada y repetir tres veces con caché limpia en el puerto 3201.

```sh
npx lighthouse@12.8.2 http://127.0.0.1:3201/ --chrome-flags="--headless" --only-categories=performance,accessibility --output=json --output-path=./.next-web/audit.json
```
