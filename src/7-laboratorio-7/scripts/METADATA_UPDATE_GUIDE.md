# 🔄 Qdrant Metadata Update Guide

## Overview

This guide explains how to update Qdrant embeddings with the category and subcategory metadata generated from `books-categories.json`.

The workflow:
1. `index.ts` → Creates embeddings in Qdrant (without categories)
2. `categorize-books.ts` → Generates `books-categories.json` with categories
3. `update-qdrant-metadata.ts` → Updates Qdrant with category metadata

---

## Files Overview

### 1. `update-qdrant-metadata.ts` ⭐ (Main Script)

**Purpose:** Updates all embeddings in Qdrant with category and subcategory metadata

**What it does:**
- Connects to Qdrant at `http://localhost:6333`
- Reads `books-categories.json`
- Fetches all points from the `book_summaries` collection
- Matches points by filename (via `source` metadata)
- Adds `categories` and `subcategories` arrays to each point's payload
- Reports progress and statistics

**Usage:**
```bash
npx tsx src/7-laboratorio-7/update-qdrant-metadata.ts
```

**Output:**
```
📚 Starting to update Qdrant embeddings with category metadata

✅ Loaded 30 books from categories file

🔍 Checking Qdrant connection at http://localhost:6333...
✅ Connected to Qdrant

📖 Fetching all points from collection: book_summaries
✅ Found 2142 points in Qdrant

🔄 Processing and updating metadata...

✅ Updated 50 points... (from 5 unique files)
✅ Updated 100 points... (from 10 unique files)
...

📊 UPDATE SUMMARY
✅ Successfully updated: 2142 points
⚠️ Skipped: 0 points
📚 Unique files processed: 30

Files updated:
  • 01-to-kill-a-mockingbird.txt: 4 categories, 12 subcategories
  • 02-1984.txt: 4 categories, 12 subcategories
  ... and 28 more

✅ Metadata update complete!
```

### 2. `demo-metadata-update.ts` (Demonstration Script)

**Purpose:** Shows what the metadata update would do without connecting to Qdrant

**What it does:**
- Loads `books-categories.json`
- Shows example payload transformations
- Displays statistics about categories
- Provides instructions for running the actual update

**Usage:**
```bash
npx tsx src/7-laboratorio-7/demo-metadata-update.ts
```

---

## Complete Workflow

### Step 1: Start Qdrant

```bash
docker run -p 6333:6333 qdrant/qdrant
```

Verify it's running:
```bash
curl http://localhost:6333/health
```

### Step 2: Populate Qdrant with Embeddings

```bash
npx tsx src/7-laboratorio-7/index.ts
```

Expected output:
```
✅ Embedding dimensions: 1536
✅ [1/2142] Documento guardado
✅ [2/2142] Documento guardado
...
📊 Resultado: 2142 guardados, 0 fallos de 2142 documentos
```

### Step 3: Generate Categories (Already Done)

```bash
npx tsx src/7-laboratorio-7/categorize-books.ts
```

This creates `books-categories.json` with all categories.

### Step 4: Update Metadata in Qdrant ⭐

```bash
npx tsx src/7-laboratorio-7/update-qdrant-metadata.ts
```

This adds the categories to each embedding's metadata.

### Step 5: Verify (Optional)

Query Qdrant to see the updated metadata:

```bash
curl -X POST http://localhost:6333/collections/book_summaries/points/search \
  -H "Content-Type: application/json" \
  -d '{
    "vector": [0.1, 0.2, 0.3],
    "limit": 5,
    "with_payload": true
  }'
```

---

## Data Structure

### Before Update (In Qdrant)

Each point has basic metadata:
```json
{
  "id": 123,
  "vector": [0.1, 0.2, ...],
  "payload": {
    "source": "01-to-kill-a-mockingbird.txt",
    "loc": {
      "lines": {
        "from": 1,
        "to": 50
      }
    }
  }
}
```

### After Update (In Qdrant)

Each point has enriched metadata with categories:
```json
{
  "id": 123,
  "vector": [0.1, 0.2, ...],
  "payload": {
    "source": "01-to-kill-a-mockingbird.txt",
    "loc": {
      "lines": {
        "from": 1,
        "to": 50
      }
    },
    "categories": [
      "Fiction",
      "Literary Fiction",
      "Historical Fiction",
      "Drama"
    ],
    "subcategories": [
      "Coming of Age",
      "Social Justice",
      "Legal Drama",
      "Race Relations",
      "Moral Philosophy",
      "Southern Gothic",
      "Family Drama",
      "Political Commentary",
      "Childhood Innocence",
      "American South",
      "Classic Literature",
      "Courtroom Drama"
    ]
  }
}
```

---

## Statistics

### Books Processed
- **Total:** 30 books
- **Files:** One entry per filename

### Categories
- **Main Categories:** 41 unique values
- **Average per book:** 4.0 categories
- **Total assigned:** 119 category tags

### Subcategories
- **Unique Subcategories:** 318 unique values
- **Average per book:** 14.0 subcategories
- **Total assigned:** 420 subcategory tags

### Qdrant Points
- **Total points:** 2,142 (30 books × ~71 chunks per book)
- **Points updated:** 2,142
- **Update time:** ~30-60 seconds (depends on Qdrant performance)

---

## How the Matching Works

The script uses the `source` metadata field to match Qdrant points with our category data:

1. **Qdrant Point** has `source: "01-to-kill-a-mockingbird.txt"`
2. **Categories Map** contains key `"01-to-kill-a-mockingbird.txt"`
3. **Script** finds the matching entry and adds its categories/subcategories
4. **Result** → Point's payload is enriched with metadata

**Example:**
```
Qdrant: source="02-1984.txt" → Found in categories JSON
Add to payload:
  - categories: ["Fiction", "Science Fiction", "Classic Literature", "Political Fiction"]
  - subcategories: ["Dystopian", "Totalitarianism", ...]
```

---

## Error Handling

The script handles several cases:

### ✅ Success
- Point matched with categories
- Metadata updated successfully
- Logged and counted

### ⚠️ Skipped (No matching categories)
- Point has no `source` field
- Filename not found in categories JSON
- Logged as skipped, not counted as error

### ❌ Connection Error
- Qdrant not running
- Network issues
- Clear error message with instructions

---

## Advanced: Running All Steps

```bash
# 1. Start Qdrant (in a separate terminal)
docker run -p 6333:6333 qdrant/qdrant

# 2. Run index.ts to populate embeddings
npx tsx src/7-laboratorio-7/index.ts

# 3. (Categorize-books.ts already done - generates books-categories.json)

# 4. Update metadata in Qdrant
npx tsx src/7-laboratorio-7/update-qdrant-metadata.ts

# 5. Query to verify
curl -X POST http://localhost:6333/collections/book_summaries/points/search \
  -H "Content-Type: application/json" \
  -d '{
    "vector": [0.1, 0.2, 0.3, ...],
    "limit": 1,
    "with_payload": true
  }' | head -50
```

---

## Troubleshooting

### "Cannot connect to Qdrant at http://localhost:6333"
**Solution:** Make sure Qdrant is running
```bash
docker run -p 6333:6333 qdrant/qdrant
```

### "Collection 'book_summaries' not found"
**Solution:** Run `index.ts` first to populate the collection
```bash
npx tsx src/7-laboratorio-7/index.ts
```

### "No categories found for file X"
**Solution:** This filename doesn't exist in `books-categories.json`
- Check that `categorize-books.ts` completed successfully
- Verify the filename matches exactly

### Script runs but no points are updated
**Solution:** Check that:
1. ✅ Qdrant is connected
2. ✅ Collection has points (`index.ts` was run)
3. ✅ Categories file exists (`categorize-books.ts` was run)

---

## Performance Notes

- **Points per file:** ~71 chunks (due to RecursiveCharacterTextSplitter)
- **Update time:** ~1 second per point
- **Total runtime:** 2-5 minutes for all 2,142 points
- **Memory usage:** ~100-200 MB
- **Network overhead:** Minimal (HTTP requests)

---

## Next Steps

After updating metadata, you can:

1. **Search with Categories Filter**
   ```bash
   curl -X POST http://localhost:6333/collections/book_summaries/points/search \
     -H "Content-Type: application/json" \
     -d '{
       "vector": [...],
       "filter": {
         "must": [
           {
             "key": "categories",
             "match": {
               "value": "Science Fiction"
             }
           }
         ]
       },
       "limit": 10
     }'
   ```

2. **Build Recommendation Engine**
   - Query similar embeddings
   - Filter by shared categories
   - Rank by category overlap

3. **Create Analytics Dashboard**
   - Count points per category
   - Visualize subcategory distribution
   - Track reading recommendations

4. **Integrate with Application**
   - Expose search API with category filters
   - Create UI for browsing by category
   - Build recommendation features

---

**Status:** ✅ Ready to Use  
**Last Updated:** December 3, 2026
