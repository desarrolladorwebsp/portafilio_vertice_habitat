# Vértice Arquitectura 4.0

El paisaje abre la página. La fotografía, el boceto del mismo lugar y la ficha de cada obra permiten recorrerla como un proyecto arquitectónico. La navegación se recoge al bajar. El cobre identifica acciones y números de sección.

## Tipografía

Escala editorial de referencia de cuarta justa (1,333) sobre 16 px, ajustada ópticamente para la altura de Instrument Serif. Manrope mantiene la legibilidad del español en párrafos, acciones y formularios. Se conserva IBM Plex Mono del diseño aprobado solo para índices y datos técnicos. Las tres familias se sirven localmente.

| Función | Escritorio | Móvil | Interlineado | Peso | Uso |
|---|---|---|---|---|---|
| Portada | 82–150 px | 56–92 px | 0,93 | 400 cursiva | Solo el titular inicial |
| Sección | 38–72 px | 38 px | 1,07 | 400 | Una frase corta con un énfasis, sin párrafos en cursiva |
| Obras | 26–40 px | 26 px | 1,04 | 400 | Nombre de obra, sin datos técnicos |
| Texto | 16–20 px | 16 px | 1,5 | 500 | Fichas hasta 62 caracteres por línea y presentación breve hasta 34, sin justificar |
| Datos | 12–15 px | 12 px | 1,5 | 500 | Lugares, medidas e índices. Nunca párrafos en mayúsculas |

En pantallas pequeñas se permite una segunda línea para los datos. Evitar reducir la letra para forzar el ajuste, centrar párrafos largos o mezclar más de dos pesos por componente.

## Superficies y movimiento

Marfil #F7F3EC, tinta #251F1B y terracota #A14522. Radios de 14 a 22 px en imágenes y de 8 px en botones. Reservar las sombras más profundas para los elementos superpuestos.

En la portada el movimiento sigue al desplazamiento. En el proceso el encuadre pasa del terreno al dibujo completo, revela parte de la fotografía y termina en la casa construida. Con movimiento reducido las vistas cambian directamente. Los controles deben seguir siendo accesibles por teclado.

## Obras y recorrido

Las portadas de móvil se seleccionan mediante picture a 767 px o menos. El carrusel admite gestos laterales. Las cuatro rutas /obras se generan durante la compilación. Desde la portada se conserva la posición de origen y se usa la API View Transitions cuando está disponible. Cada planta es un esquema conceptual de una obra ficticia.

La secuencia del proceso combina líneas topográficas ilustrativas, boceto y foto con un control que se arrastra directamente sobre la imagen. Solo sigue el desplazamiento en pantallas desde 1000 × 720 con movimiento habilitado. Los controles por etapas y el deslizador también funcionan con teclado.

## Cierre editorial
El desplazamiento funde dos tomas alineadas del mismo paisaje. El formulario marfil se superpone por debajo de las ventanas y pasa a una columna en tablet y móvil. La versión con movimiento reducido mantiene el atardecer estático. El botón prepara un borrador en la aplicación de correo del visitante.
