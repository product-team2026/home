'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

const ALL_TAGS = [
  'Italian', 'Mexican', 'Chinese', 'Japanese', 'Thai', 'Indian', 'Mediterranean', 'French', 'Korean', 'Vietnamese', 'American', 'Middle Eastern',
  'Breakfast', 'Brunch', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Appetizer', 'Side Dish',
  'Vegetarian', 'Vegan', 'Keto', 'Gluten-Free', 'Dairy-Free', 'Low-Carb', 'Paleo',
  'Easy', 'Medium', 'Hard',
  'Quick', 'Standard', 'Long',
  'Chicken', 'Beef', 'Pork', 'Seafood', 'Tofu', 'Eggs', 'Plant-Based',
  'Weeknight', 'Weekend', 'Holiday', 'Party', 'Meal Prep'
]

interface Recipe {
  id: string
  name: string
  cuisine: string
  tags: string
  prepTime: number
  cookTime: number
  servings: number
  sourceType: string
  imageUrl?: string
}

export default function CookbookPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/recipes')
      .then(r => r.json())
      .then(data => { setRecipes(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    )
  }

  const filtered = recipes.filter(r => {
    const tags = JSON.parse(r.tags || '[]') as string[]
    const matchesTags = selectedTags.length === 0 || selectedTags.every(t => tags.includes(t) || r.cuisine === t)
    const matchesSearch = !search || r.name.toLowerCase().includes(search.toLowerCase())
    return matchesTags && matchesSearch
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Cookbook</h1>
        <Link href="/cookbook/add" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + Add Recipe
        </Link>
      </div>

      <input
        type="text"
        placeholder="Search recipes..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      <div className="flex flex-wrap gap-2">
        {ALL_TAGS.map(tag => (
          <button
            key={tag}
            onClick={() => toggleTag(tag)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              selectedTags.includes(tag)
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No recipes found</p>
          <Link href="/cookbook/add" className="text-blue-600 hover:underline">
            Add your first recipe
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(recipe => {
            const tags = JSON.parse(recipe.tags || '[]') as string[]
            return (
              <Link key={recipe.id} href={`/cookbook/${recipe.id}`} className="block bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                {recipe.imageUrl ? (
                  <img src={recipe.imageUrl} alt={recipe.name} className="w-full h-40 object-cover" />
                ) : (
                  <div className="w-full h-40 bg-gray-100 flex items-center justify-center text-4xl">🍽️</div>
                )}
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-1">{recipe.name}</h3>
                  {recipe.cuisine && <p className="text-gray-500 text-sm mb-2">{recipe.cuisine}</p>}
                  <div className="flex gap-2 text-sm text-gray-500 mb-3">
                    {recipe.prepTime > 0 && <span>Prep: {recipe.prepTime}m</span>}
                    {recipe.cookTime > 0 && <span>Cook: {recipe.cookTime}m</span>}
                    <span>{recipe.servings} servings</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {tags.slice(0, 3).map(tag => (
                      <span key={tag} className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full">{tag}</span>
                    ))}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
