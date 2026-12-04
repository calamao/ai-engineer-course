1. ¿Qué diferencia hay entre una búsqueda semántica y una búsqueda por palabras clave?

La búsqueda por palabras clave busca las palabras exactas, la búsqueda semántica hace uso del significado de la pregunta y el significado del texto, tanto a nivel de sinónimos y contextual para encontrar los resultados más "cercanos" a nivel de significado entre la pregunta y las respuestas.

2. ¿Por qué debemos utilizar el mismo modelo para vectorizar los textos y las consultas?

Para que las funciones matemáticas detrás de las búsquedas surjan efecto, el embedding de la pregunta y los textos a buscar han de generar el mismo tipo de vectores (misma diménsión).

En el caso del embed model de la academia es de 1024 dimensiones.

3. ¿Cómo podemos evitar devolver resultados irrelevantes?

Podemos hacer un filtrado por "similitud" y poner un "threshold" por debajo del cual los resultados son descartados.

En las capturas de pantalla de las búsquedas se pueden ver los resultados ordenados por similitud.

También es importante ajustar los "splitters" para evitar perder contexto en los "chunks" generados.
En mi caso, para la búsqueda de libros da la sensación que los splitters deberían abarcar el resumen entero del libro (sin split) para no perder el contexto y que la búsqueda sea más relevante.

También el modelo matemático debe ser algo a tener en cuenta, imagino que cuantas más dimensiones más específica puede ser la búsqueda, pero eso ya se escapa de mi comprensión.
