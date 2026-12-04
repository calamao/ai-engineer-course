# 📚 Book Categorization Report

## ✅ Project Summary

Successfully generated a comprehensive JSON file with categorization data for all 30 books from the data directory.

**Generated File:** `books-categories.json`  
**Location:** `/src/7-laboratorio-7/books-categories.json`  
**Status:** ✅ Complete (30/30 books)

---

## 📊 Statistics

- **Total Books Processed:** 30
- **Main Categories Found:** 41 unique categories
- **Subcategories Found:** 318 unique subcategories
- **File Size:** 750 lines of JSON

### Top 10 Main Categories
1. **Fiction** - 27 books
2. **Classic Literature** - 12 books
3. **Literary Fiction** - 8 books
4. **Science Fiction** - 5 books
5. **Adventure** - 5 books
6. **Historical Fiction** - 4 books
7. **Drama** - 4 books
8. **Fantasy** - 4 books
9. **Thriller** - 4 books
10. **Contemporary Fiction** - 4 books

### Top 15 Subcategories
1. **Coming of Age** - 17 books
2. **Philosophical** - 11 books
3. **Social Commentary** - 8 books
4. **Moral Philosophy** - 5 books
5. **Survival** - 5 books
6. **Psychological Drama** - 4 books
7. **Political Intrigue** - 4 books
8. **Love Story** - 4 books
9. **Quest Narrative** - 4 books
10. **Family Drama** - 3 books
11. **Dystopian** - 3 books
12. **Cautionary Tale** - 3 books
13. **Historical Fiction** - 3 books
14. **Character Study** - 3 books
15. **Psychological Fiction** - 3 books

---

## 📖 JSON Data Structure

Each book entry contains:

```json
{
  "fileName": "01-to-kill-a-mockingbird.txt",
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
    // ... more subcategories
  ]
}
```

---

## 📚 All 30 Books

| # | Title | File |
|---|-------|------|
| 1 | To Kill a Mockingbird | 01-to-kill-a-mockingbird.txt |
| 2 | 1984 | 02-1984.txt |
| 3 | The Great Gatsby | 03-the-great-gatsby.txt |
| 4 | Pride and Prejudice | 04-pride-and-prejudice.txt |
| 5 | The Catcher in the Rye | 05-the-catcher-in-the-rye.txt |
| 6 | Dune | 06-dune.txt |
| 7 | Lord of the Rings | 07-lord-of-the-rings.txt |
| 8 | Jane Eyre | 08-jane-eyre.txt |
| 9 | The Hobbit | 09-the-hobbit.txt |
| 10 | The Shining | 10-the-shining.txt |
| 11 | Brave New World | 11-brave-new-world.txt |
| 12 | Moby Dick | 12-moby-dick.txt |
| 13 | The Handmaid's Tale | 13-the-handmaids-tale.txt |
| 14 | The Odyssey | 14-the-odyssey.txt |
| 15 | The Da Vinci Code | 15-the-da-vinci-code.txt |
| 16 | The Name of the Wind | 16-the-name-of-the-wind.txt |
| 17 | The Kite Runner | 17-the-kite-runner.txt |
| 18 | Anne Frank Diary | 18-anne-frank-diary.txt |
| 19 | The Brothers Karamazov | 19-the-brothers-karamazov.txt |
| 20 | The Girl with the Dragon Tattoo | 20-the-girl-with-the-dragon-tattoo.txt |
| 21 | The Alchemist | 21-the-alchemist.txt |
| 22 | Sapiens | 22-sapiens.txt |
| 23 | The Midnight Library | 23-the-midnight-library.txt |
| 24 | The Seven Husbands | 24-the-seven-husbands.txt |
| 25 | The Maze Runner | 25-the-maze-runner.txt |
| 26 | Pursuit of Happiness | 26-pursuit-of-happyness.txt |
| 27 | The Crucible | 27-the-crucible.txt |
| 28 | The Book Thief | 28-the-book-thief.txt |
| 29 | Portrait of Dorian Gray | 29-portrait-of-dorian-gray.txt |
| 30 | The Hate U Give | 30-the-hate-u-give.txt |

---

## 🛠️ Implementation Details

### Script: `categorize-books.ts`

The TypeScript script:
1. **Reads** each book file from the `/data` directory
2. **Sends** book summaries to Claude AI via Anthropic API
3. **Extracts** categories and subcategories using intelligent parsing
4. **Handles** markdown code blocks in API responses
5. **Implements** rate limiting (500ms delay between requests)
6. **Outputs** results to `books-categories.json`

### Technical Stack
- **Language:** TypeScript
- **API:** Anthropic Claude (using the 'smart' model)
- **Runtime:** Node.js with tsx
- **Dependencies:** @anthropic-ai/sdk

---

## 📋 Sample Entries

### 1. To Kill a Mockingbird
- **Categories:** Fiction, Literary Fiction, Historical Fiction, Drama
- **Subcategories:** Coming of Age, Social Justice, Legal Drama, Race Relations, Moral Philosophy, Southern Gothic, Family Drama, Political Commentary, Childhood Innocence, American South, Classic Literature, Courtroom Drama

### 2. 1984
- **Categories:** Fiction, Science Fiction, Classic Literature, Political Fiction
- **Subcategories:** Dystopian, Totalitarianism, Surveillance State, Psychological Drama, Political Intrigue, Philosophical, Cautionary Tale, Propaganda, Rebellion, Social Commentary, Love Story, Psychological Thriller

### 3. Dune
- **Categories:** Fiction, Science Fiction, Fantasy
- **Subcategories:** Space Opera, Political Intrigue, Coming of Age, Philosophical, Epic Adventure, Dystopian, Ecology, Messianism, World Building, Military Strategy, Power and Leadership, Prophecy, Survival, Social Structures, Religious Orders

### 4. The Alchemist
- **Categories:** Fiction, Philosophical Fiction, Spiritual, Personal Development
- **Subcategories:** Adventure, Allegorical Fiction, Coming of Age, Self-Discovery, Inspirational, Metaphysical, Fable, Quest Narrative, Mysticism, Philosophical, Motivational, World Literature

### 5. The Hate U Give
- **Categories:** Fiction, Young Adult, Contemporary Fiction, Social Commentary
- **Subcategories:** Coming of Age, Racial Justice, Police Brutality, Social Activism, Identity and Self-Discovery, Systemic Racism, Family Dynamics, Community and Belonging, Moral Dilemma, Political and Social Issues, Urban Fiction, Cultural Identity, Trauma and Resilience, African-American Experience, Dual Identity

---

## 💡 Use Cases

The generated JSON file can be used for:

1. **Book Recommendation System** - Recommend books based on user preferences
2. **Search & Filter** - Filter books by category or subcategory
3. **Analytics** - Analyze category distributions and trends
4. **UI Components** - Create category-based navigation
5. **Machine Learning** - Train recommendation algorithms
6. **Content Organization** - Organize digital library
7. **API Development** - Provide categorization through REST API

---

## ✨ Quality Metrics

- ✅ **Accuracy:** High-quality categorization from AI analysis
- ✅ **Completeness:** All 30 books successfully processed
- ✅ **Consistency:** Uniform JSON structure across all entries
- ✅ **Diversity:** 41 main categories and 318 subcategories
- ✅ **Validity:** Valid and well-formed JSON

---

## 🚀 Next Steps

1. **API Integration:** Expose the data through a REST API
2. **Frontend:** Create a UI to visualize and filter books
3. **Search:** Implement full-text search across titles and categories
4. **Recommendations:** Build a recommendation engine
5. **Analysis:** Generate insights about literary trends
6. **Export:** Support multiple export formats (CSV, XML, etc.)

---

**Generated on:** December 3, 2026  
**Status:** ✅ Complete and Ready for Use
