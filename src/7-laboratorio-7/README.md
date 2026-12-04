# Laboratorio 7: Búsqueda Semántica con Vectores

Este laboratorio implementa un sistema de búsqueda semántica usando embeddings de OpenAI y una base de datos de vectores en Qdrant.

## Configuración Requerida

Asegúrate de tener:

- Qdrant ejecutándose en `http://localhost:6333`
- Variables de entorno configuradas (`.env`):
  ```
  OPENAI_API_KEY=your_key
  OPENAI_API_BASE_URL=your_base_url
  ```
- Archivos de datos `.txt` en la carpeta `data/`
- Categorías definidas en `books-categories.json`

## Scripts Disponibles

### 1. **Indexar documentos**

```bash
npm run practice-7
```

**Qué hace:**

- Lee todos los archivos `.txt` de la carpeta `data/`
- Los divide en chunks (bloques de 350 caracteres)
- Genera embeddings usando OpenAI
- Almacena los vectores en Qdrant con metadatos de categorías
- Muestra progreso y estadísticas finales

**Cuando ejecutar:** Cuando agregues nuevos documentos o quieras reconstruir el índice.

---

### 2. **Buscar por similitud**

```bash
npm run practice-7:search-books
```

**Qué hace:**

- Ejecuta 3 búsquedas semánticas predefinidas:
  1. Libros sobre aventura y magia
  2. Libros sobre temas sociales y distopía
  3. Libros sobre misterio y crímenes
- Muestra los 3 resultados más similares con puntuación de similitud

---

## Análisis

[analisis.md](./analisis.md)

---

## Ejemplos de Búsqueda

### Búsqueda 1: Aventura y Magia

![Search 1 - Adventure and Magic](./deliverables/search-1.png)

### Búsqueda 2: Temas Sociales y Distopía

![Search 2 - Social Themes and Dystopia](./deliverables/search-2.png)

### Búsqueda 3: Misterio

![Search 3 - Mystery](./deliverables/search-3.png)

### Búsqueda 4: Con Filtro de Categoría

![Search 4 - With Category Filter](./deliverables/search-4-with-category.png)

### Búsqueda 5: Búsqueda Personalizada

![Search 5 - Custom Query](./deliverables/search-5.png)

---

## Qdrant Database

### Colección de Vectores

![Qdrant Collection](./deliverables/qdrant-collection.png)

### Metadatos de Puntos

![Qdrant Point Metadata](./deliverables/qdrant-point-metadata.png)

---

## Opciones Avanzadas para Búsqueda

### Buscar con Consulta Personalizada

```bash
npm run practice-7:search-books -- --query "Tu consulta aquí"
```

**Reemplaza las 3 búsquedas predefinidas por una única consulta personalizada.**

**Ejemplo:**

```bash
npm run practice-7:search-books -- --query "Amor y traición en un mundo mágico"
```

---

### Filtrar por Categoría

```bash
npm run practice-7:search-books -- --category "NombreCategoria"
```

**Filtra los resultados a nivel de base de datos, buscando en categorías y subcategorías.**

**Ejemplo:**

```bash
npm run practice-7:search-books -- --category "Fantasy"
```

---

### Combinaciones Útiles

**Búsqueda personalizada + categoría:**

```bash
npm run practice-7:search-books -- --query "Magia antigua" --category "Fantasy"
```

**Búsqueda personalizada + más resultados:**

```bash
npm run practice-7:search-books -- --query "Misterio" --num-results 5
```

**Todo junto:**

```bash
npm run practice-7:search-books -- --query "Crímenes sin resolver" --category "Mystery" --num-results 10
```

---

## Parámetros de Búsqueda

| Parámetro       | Tipo   | Default                    | Descripción                                                      |
| --------------- | ------ | -------------------------- | ---------------------------------------------------------------- |
| `--query`       | string | (3 búsquedas predefinidas) | Consulta personalizada para reemplazar las búsquedas por defecto |
| `--category`    | string | (sin filtro)               | Filtra resultados por categoría o subcategoría                   |
| `--num-results` | number | 3                          | Cantidad de resultados a retornar                                |

---

## Estructura del Proyecto

```
7-laboratorio-7/
├── index.ts                    # Script para indexar documentos
├── search-books.ts             # Script para buscar documentos
├── books-categories.json       # Mapeo de archivos a categorías
├── data/                       # Carpeta con archivos .txt
├── scripts/                    # Scripts usados durante el desarrollo (no son parte de la entrega)
└── README.md                   # Este archivo
```

---

## Workflow Típico

1. **Preparar datos:**
   - Colocar archivos `.txt` en la carpeta `data/`
   - Actualizar `books-categories.json` con las categorías

2. **Indexar:**

   ```bash
   npm run practice-7
   ```

3. **Buscar:**
   ```bash
   # Búsquedas por defecto
   npm run practice-7:search-books

   # O con opciones personalizadas
   npm run practice-7:search-books -- --query "tu búsqueda" --category "Categoría"
   ```

---

## Notas Técnicas

- El filtrado de categoría se realiza en memoria después de obtener resultados de búsqueda
  - Se obtienen 3x los resultados solicitados de Qdrant, luego se filtran por categoría
  - Se intentó usar Qdrant's MatchAny filter según la documentación oficial, pero la integración con LangChain no procesó correctamente los filtros en arrays
  - Por lo tanto, implementamos el filtrado en memoria como solución alternativa funcional
- Los embeddings se generan con modelo `embed` de OpenAI (1024 dimensiones)
- Las búsquedas usan similitud de coseno para encontrar los documentos más relevantes
- Se incluyen reintentos automáticos para manejar errores de conexión
- Las categorías y subcategorías se almacenan como arrays de strings en los metadatos
