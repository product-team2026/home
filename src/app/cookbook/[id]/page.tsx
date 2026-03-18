'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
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
  prepTime: number
  cookTime: number
  servings: number
  ingredients: string
  prepSteps: string
  cookSteps: string
  sourceUrl?: string
  sourceType: string
  imageUrl?: string
}

export default function RecipeDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/recipes/${params.id}`)
      .then(r => r.json())
      .then(data => { setRecipe(data); setLoading(false) })
      .catch(() => { setLoading(false); router.push('/cookbook') })
  }, [params.id])

  const deleteRecipe = async () => {
    if (!confirm('Delete this recipe?')) return
    await fetch(`/api/recipes/${params.id}`, { method: 'DELETE' })
    router.push('/cookbook')
  }

  if (loading) return <div className="text-center py-12 text-gray-500">Loading...</div>
  if (!recipe) return null

  const tags = JSON.parse(recipe.tags || '[]') as string[]
  const ingredients = JSON.parse(recipe.ingredients || '[]') as Ingredient[]
  const prepSteps = JSON.parse(recipe.prepSteps || '[]') as string[]
  const cookSteps = JSON.parse(recipe.cookSteps || '[]') as string[]

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/cookbook" className="text-gray-500 hover:text-gray-700">← Back</Link>
        <h1 className="text-3xl font-bold flex-1">{recipe.name}</h1>
        <button onClick={deleteRecipe} className="text-red-500 hover:text-red-700 text-sm">Delete</button>
      </div>

      {recipe.imageUrl && (
        <img src={recipe.imageUrl} alt={recipe.name} className="w-full h-64 object-cover rounded-xl" />
      )}

      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
        {recipe.cuisine && <span>🌍 {recipe.cuisine}</span>}
        {recipe.prepTime > 0 && <span>⏱ Prep: {recipe.prepTime} min</span>}
        {recipe.cookTime > 0 && <span>🍳 Cook: {recipe.cookTime} min</span>}
        <span>🍽️ {recipe.servings} servings</span>
        {recipe.sourceUrl && (
          <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
            View source ({recipe.sourceType})
          </a>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {tags.map(tag => (
          <span key={tag} className="bg-blue-50 text-blue-700 text-sm px-3 py-1 rounded-full">{tag}</span>
        ))}
      </div>

      {ingredients.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">Ingredients</h2>
          <ul className="space-y-2">
            {ingredients.map((ing, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0" />
                <span className="font-medium">{ing.name}</span>
                {(ing.amount || ing.unit) && (
                  <span className="text-gray-500 ml-auto">{ing.amount} {ing.unit}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {prepSteps.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">Prep Steps</h2>
          <ol className="space-y-3">
            {prepSteps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium">{i + 1}</span>
                <p className="text-gray-700">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      )}

      {cookSteps.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">Cook Steps</h2>
          <ol className="space-y-3">
            {cookSteps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center text-sm font-medium text-orange-700">{i + 1}</span>
                <p className="text-gray-700">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
