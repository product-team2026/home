# Cookbook & Grocery App

## Tech Stack
- **Frontend**: Next.js 14 + React + TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (via Prisma) - simple to start, can migrate later
- **AI**: OpenAI API for recipe extraction from Instagram/YouTube
- **State**: React Context or Zustand

## Features

### 1. Cookbook
- Recipe storage with filtering by tags
- Import from Instagram/YouTube URLs
- AI-powered recipe extraction
- Recipe detail view with ingredients & steps

### 2. Grocery List
- Manual entry
- Generate from selected recipes
- Checkbox/todo style list
- Random recipe picker

## Recipe Tags (Brainstormed)

**By Cuisine:**
- Italian, Mexican, Chinese, Japanese, Thai, Indian, Mediterranean, French, Korean, Vietnamese, American, Middle Eastern

**By Meal Type:**
- Breakfast, Brunch, Lunch, Dinner, Snack, Dessert, Appetizer, Side Dish

**By Diet:**
- Vegetarian, Vegan, Keto, Gluten-Free, Dairy-Free, Low-Carb, Paleo

**By Difficulty:**
- Easy, Medium, Hard

**By Cooking Time:**
- Quick (< 30 min), Standard (30-60 min), Long (> 60 min)

**By Protein:**
- Chicken, Beef, Pork, Seafood, Tofu, Eggs, Plant-Based

**By Occasion:**
- Weeknight, Weekend, Holiday, Party, Meal Prep

## Recipe Suggestion Algorithm

**Priority Score = (Matched / Required) * 100 - (Missing * 5)**

Rules:
1. Recipes with ALL ingredients matched = highest priority
2. Sort by match percentage (descending)
3. Show cookbook recipes first, then system library
4. Display: matched count, missing count, missing items list

## Data Models

```typescript
Recipe {
  id: string
  name: string
  cuisine: string
  tags: string[]
  prepTime: number // minutes
  cookTime: number // minutes
  servings: number
  ingredients: Ingredient[]
  prepSteps: string[]
  cookSteps: string[]
  sourceUrl?: string
  sourceType: 'instagram' | 'youtube' | 'manual'
  imageUrl?: string
  createdAt: Date
  updatedAt: Date
}

Ingredient {
  name: string
  amount: number
  unit: string // cups, tbsp, tsp, oz, g, ml, pieces
}

GroceryList {
  id: string
  name: string
  items: GroceryItem[]
  recipeIds: string[]
  createdAt: Date
}

GroceryItem {
  ingredient: string
  amount: number
  unit: string
  checked: boolean
  fromRecipe: string // recipe name
  category: string // produce, dairy, meat, pantry, etc.
}
```

## Pages

1. `/` - Home with recipe suggestions
2. `/cookbook` - All recipes with tag filter
3. `/cookbook/[id]` - Recipe detail
4. `/cookbook/add` - Add recipe (manual or import)
5. `/grocery` - Grocery lists
6. `/grocery/create` - Create grocery list
7. `/suggest` - Recipe suggestion (pick ingredients)
