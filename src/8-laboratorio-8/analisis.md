1. ¿Qué diferencias existen entre KNN y ANN?

KNN hace un búsqueda "fullscan" para encontrar las similitudes más cercanas a un vector.
Un fullscan siempre encontrará los vectores más cercados a costa de computar todos los nodos, usando muchos más recursos.

ANN intenta hacer lo mismo sin hacer "fullscan". Para eso utiliza índices, como el HSNW, donde se dividen los nodos en regiones para acotar la búsqueda, y además para cada nodo se le asignan resultados "similares" que permiten navegar entre nodos para encontrar los N más cercanos al vector de entrada.

2. ¿Cómo afectan los parámetros de HNSW a la velocidad, precisión y consumo de memoria?

En el experimento ejecutado, desgraciadamente no he podido apreciar diferencias significativas ni en velocidad ni precisión.
Ver [HSNW experiment](./deliverables/hnsw-experiment.png)

De hecho me ha sorprendido que HSNW haya coseguido dar un recall igual a un "fullscan" (100%) en todos los casos. Y me he asegurado de forzar la búsqueda por índice con estos valores `indexing_threshold = 10` y `full_scan_threshold = 10`. Sí que se puede ver que el tiempo de búsqueda se reduce a la mitad, de 4 ms fullscan a 2 ms de media con HSNW.

Pero en principio, según la teoría, y lo voy a decir de cabeza:

- m: especifica el número de nodos vecinos. A menos nodos vecinos debe disminuir la precisión de los resultados pero será menor consumo de memoria y mayor velocidad. Afecta en la indexación (se fija ahí el valor) y en la performance de búsqueda.
- ef_construct: para encontrar los m vecinos se seleccionan "ef_construct" candidatos y entre ellos se seleccionan los "mejores". Esto afecta a la hora de indexar (siendo mayor el costo cuanto mayor es el valor), no afecta en el momento de buscar, pero sí debería mejorar la precisión de los resultados cuanto mayor es el valor.
- hnsw_ef: acota en el momento de la búsqueda cuantos nodos vecinos se deben seguir para encontrar los resultados. Debería ser siempre menor o igual a "m". Esto hará que la búsqueda sea más rápida cuanto menor sea este valor pero menos precisos serán los resultados.

3. ¿Por qué los resultados más similares no siempre son los más útiles?

Cuando hay muchos resultados similares (muy repetitivos) a veces no va a tener sentido devolverlos. Para ello utilizamos los parámetros de búsqueda MMR de "diversidad" para devolver resultados "diferentes" dentro de los nodos encontrados en vez de devolver los "top más cercanos".

4. ¿En qué situaciones utilizarías MMR en un sistema RAG?

Siempre que me interese dar una diversidad de resultados manteniendo la coherencia. Como he dicho antes cuando sabemos que hay muchos documentos con mucha repetición de información nos interesará subir la diversidad para encontrar resultados significativos.
