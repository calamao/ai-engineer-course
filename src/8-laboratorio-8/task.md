Generar los embeddings de los titulares utilizando el modelo embed de la academia y almacenarlos en una colección de Qdrant utilizando la similitud del coseno.

Lo que tiene que hacer tu buscador
Búsqueda exacta (KNN). Recupera los 5 vectores más cercanos mediante una búsqueda exhaustiva (exact=True).

Búsqueda aproximada (ANN). Recupera los 5 vecinos más cercanos utilizando HNSW. Ajusta los parámetros indexing_threshold y full_scan_threshold para que Qdrant construya y utilice el índice con este volumen de datos.

Configurar HNSW. Experimenta con diferentes valores de m, ef_construct y hnsw_ef. Observa cómo afectan a la velocidad y precisión de las búsquedas.

Búsqueda MMR (Maximal Marginal Relevance). Recupera 5 resultados de entre 50 candidatos, equilibrando relevancia y diversidad. Experimenta con valores de diversity de 0, 0.5 y 1.

Comparar resultados. Ejecuta al menos 20 consultas y genera una tabla comparativa con:

Latencia media de las búsquedas.
Recall@5 de HNSW (proporción de resultados de la búsqueda exacta recuperados por HNSW).
Diversidad de los resultados con y sin MMR, medida mediante la similitud media del coseno entre los documentos recuperados.
