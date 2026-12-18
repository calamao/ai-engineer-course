## Commands

- `npm run practice-9` — Asks questions in _preguntas.json_ against the 2 RAGs (naive and agentic).. writes results in _trazas.json_

Previous to _search_ (when _loadIndex_) will generate embeddings for all the documents if not available in _"indice.json"_

- `npm run practice-9:report` — Reads _trazas.json_ and generates _informe.md_ with the table of results (which is linked in **Informe** section)

## Informe

Una tabla con una fila por pregunta y sistema: búsquedas (mínimo y máximo de las tres ejecuciones), llamadas al modelo, tokens totales, latencia media y si la respuesta fue correcta.

[informe.md](./informe.md)

**Pregunta**:
Para tu empresa, ¿qué preguntas mandarías al naive RAG y cuáles al agente? Justifícalo con la tabla.

Basándome sólo en la tabla está claro que siempre llamaría al Naive RAG, excepto para la pregunta _"¿Cuál es la capital de Japón?"_, que claramente no está relacionada con la empresa y el RAG agéntico es capaz de responder directamente sin hacer la búsqueda.
Para el resto de casos, tanto por tiempo, como tokens, como búsquedas al RAG, como aciertos en la respuesta siempre es mejor el Naive.

Curiosamente, la pregunta en la que tenía que brillar el RAG agéntico es en la de _"¿Quién suministra la cama Nido de lino, en qué localidad se fabrica y cuánto dura su garantía?"_ que sólo se puede responder si consigues recuperar 3 documentos diferentes (2,3,4).

En este caso el "naive RAG" conseguía recuperar los 3 documentos siempre (2,3,4) con su k=3. Sin embargo el "agentic RAG" con su k=2 sólo era capaz de recuperar los documentos 2 y 3, a pesar de que se le ha dado la capacidad (a través de system prompt y tool description) de hacer reintentos y hacer búsquedas de datos por separado. Y aunque así lo intentaba (como cuando buscó únicamente _"cama Nido de lino garantía duración"_), las diferentes búsquedas siempre le daban los documentos 2 y 3, con lo que no era capaz de responder al punto sobre la garantía que estaba en el documento 4.
