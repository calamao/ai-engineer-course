Enunciado
Contexto
Objetivo: construir un buscador semántico utilizando el modelo de embeddings embed de la academia y Qdrant como base de datos vectorial.

Actividades a realizar
Preparación
Si no tienes Docker, instálalo siguiendo la documentación oficial.

Ejecutar Qdrant en local:

docker run -d --name qdrant -p 127.0.0.1:6333:6333 -v qdrant_storage:/qdrant/storage qdrant/qdrant
Acceder al dashboard de Qdrant en http://localhost:6333/dashboard.

Preparar 30 textos cortos de diferentes temáticas.

Lo que tiene que hacer tu buscador
Generar embeddings. Utiliza el modelo embed de la academia para vectorizar los textos e identificar el número de dimensiones.
Almacenar embeddings. Crea una colección en Qdrant utilizando la similitud del coseno. Guarda los vectores junto con el texto original y su categoría.
Buscar por significado. Dada una consulta, devuelve los 3 textos más similares y sus puntuaciones de similitud.
Filtrar por categoría. Permite limitar los resultados a una temática concreta.
Experimentar. Prueba búsquedas con sinónimos y consultas sin relación con los textos almacenados.
