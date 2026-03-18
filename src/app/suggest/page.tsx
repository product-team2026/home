'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Ingredient {
  name: string
  amount: number
  unit: string
}

interface Recipe {
  id: string
  name: string
  cuisine: string
  tags: string
  ingredients: string
  prepTime: number
  cookTime: number
  servings: number
}

interface SuggestedRecipe extends Recipe {
  matched: number
  total: number
  missing: string[]
  score: number
}

export default function SuggestPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [have, setHave] = useState<string[]>([])
  const [inputValue, setInputValue] = useState('')
  const [suggestions, setSuggestions] = useState<SuggestedRecipe[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/recipes')
      .then(r => r.json())
      .then(data => { setRecipes(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const addIngredient = () => {
    const val = inputValue.trim().toLowerCase()
    if (!val || have.includes(val)) return
    const newHave = [...have, val]
    setHave(newHave)
    setInputValue('')
    computeSuggestions(newHave)
  }

  const removeIngredient = (ingredient: string) => {
    const newHave = have.filter(i => i !== ingredient)
    setHave(newHave)
    computeSuggestions(newHave)
  }

  const computeSuggestions = (haveList: string[]) => {
    if (haveList.length === 0) { setSuggestions([]); return }
    const results: SuggestedRecipe[] = recipes.map(recipe => {
      const ingredients = JSON.parse(recipe.ingredients || '[]') as Ingredient[]
      const total = ingredients.length
      const matched = ingredients.filter(ing =>
        haveList.some(h => ing.name.toLowerCase().includes(h) || h.includes(ing.name.toLowerCase()))
      ).length
      const missing = ingredients
        .filter(ing => !haveList.some(h => ing.name.toLowerCase().includes(h) || h.includes(ing.name.toLowerCase())))
        .map(ing => ing.name)
      const score = total === 0 ? 0 : (matched / total) * 100 - (missing.length * 5)
      return { ...recipe, matched, total, missing, score }
    })
    .filter(r => r.matched > 0)
    .sort((a, b) => b.score - a.score)
    setSuggestions(results)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Recipe Suggestions</h1>
      <p className="text-gray-600">Tell us what ingredients you have and we will suggest recipes</p>

      <div className="flex gap-2">
        <input
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addIngredient()}
          placeholder="Enter an ingredient..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <button onClick={addIngredient} className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700">
          Add
        </button>
      </div>

      {have.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {have.map(ingredient => (
            <span key={ingredient} className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
              {ingredient}
              <button onClick={() => removeIngredient(ingredient)} className="hover:text-purple-600">×</button>
            </span>
          ))}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading recipes...</div>
      ) : recipes.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-2">No recipes in your cookbook yet</p>
          <Link href="/cookbook/add" className="text-blue-600 hover:underline">Add some recipes first</Link>
        </div>
      ) : have.length === 0 ? (
        <div className="text-center py-12 text-gray-400">Add ingredients above to see suggestions</div>
      ) : suggestions.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No matching recipes found</div>
      ) : (
        <div className="space-y-4">
          {suggestions.map(recipe => {
            const tags = JSON.parse(recipe.tags || '[]') as string[]
            const pct = recipe.total === 0 ? 0 : Math.round((recipe.matched / recipe.total) * 100)
            return (
              <Link key={recipe.id} href={`/cookbook/${recipe.id}`} className="block bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-lg">{recipe.name}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-sm font-medium ${pct === 100 ? 'bg-green-100 text-green-700' : pct >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                    {pct}% match
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 mb-3">
                  {tags.slice(0, 3).map(tag => (
                    <span key={tag} className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
                </div>
                <div className="text-sm text-gray-600">
                  <span className="text-green-600">✓ {recipe.matched} matched</span>
                  {recipe.missing.length > 0 && (
                    <span className="ml-3 text-red-500">✗ missing: {recipe.missing.slice(0, 3).join(', ')}{recipe.missing.length > 3 ? '...' : ''}</span>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
