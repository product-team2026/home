'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Recipe {
  id: string
  name: string
  ingredients: string
}

interface GroceryItem {
  ingredient: string
  amount: number
  unit: string
  checked: boolean
  fromRecipe: string
  category: string
}

function guessCategory(name: string): string {
  const n = name.toLowerCase()
  if (['tomato', 'onion', 'garlic', 'pepper', 'lettuce', 'carrot', 'celery', 'mushroom', 'spinach', 'avocado', 'lemon', 'lime', 'herb', 'basil', 'parsley', 'cilantro', 'ginger'].some(v => n.includes(v))) return 'Produce'
  if (['chicken', 'beef', 'pork', 'salmon', 'tuna', 'shrimp', 'bacon', 'sausage', 'lamb'].some(v => n.includes(v))) return 'Meat & Seafood'
  if (['milk', 'cheese', 'butter', 'cream', 'yogurt', 'egg'].some(v => n.includes(v))) return 'Dairy'
  if (['flour', 'sugar', 'salt', 'oil', 'vinegar', 'sauce', 'pasta', 'rice', 'bread', 'canned', 'bean', 'stock', 'broth'].some(v => n.includes(v))) return 'Pantry'
  return 'Other'
}

export default function CreateGroceryPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [selectedRecipes, setSelectedRecipes] = useState<string[]>([])
  const [items, setItems] = useState<GroceryItem[]>([])
  const [saving, setSaving] = useState(false)
  const [manualItem, setManualItem] = useState('')

  useEffect(() => {
    fetch('/api/recipes').then(r => r.json()).then(setRecipes).catch(() => {})
  }, [])

  const toggleRecipe = (id: string) => {
    const recipe = recipes.find(r => r.id === id)!
    if (selectedRecipes.includes(id)) {
      setSelectedRecipes(prev => prev.filter(r => r !== id))
      setItems(prev => prev.filter(i => i.fromRecipe !== recipe.name))
    } else {
      setSelectedRecipes(prev => [...prev, id])
      const ingredients = JSON.parse(recipe.ingredients || '[]') as { name: string; amount: number; unit: string }[]
      const newItems: GroceryItem[] = ingredients.map(ing => ({
        ingredient: ing.name,
        amount: ing.amount,
        unit: ing.unit,
        checked: false,
        fromRecipe: recipe.name,
        category: guessCategory(ing.name)
      }))
      setItems(prev => [...prev, ...newItems])
    }
  }

  const addManualItem = () => {
    if (!manualItem.trim()) return
    setItems(prev => [...prev, {
      ingredient: manualItem.trim(),
      amount: 0,
      unit: '',
      checked: false,
      fromRecipe: '',
      category: guessCategory(manualItem)
    }])
    setManualItem('')
  }

  const removeItem = (index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index))
  }

  const save = async () => {
    if (!name.trim()) return alert('List name is required')
    setSaving(true)
    try {
      await fetch('/api/grocery-lists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, items, recipeIds: selectedRecipes })
      })
      router.push('/grocery')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/grocery" className="text-gray-500 hover:text-gray-700">← Back</Link>
        <h1 className="text-3xl font-bold">Create Grocery List</h1>
      </div>

      <div className="space-y-2">
        <label className="font-medium">List Name</label>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g., Weekly Shopping"
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </div>

      {recipes.length > 0 && (
        <div className="space-y-2">
          <label className="font-medium">Add from Recipes</label>
          <div className="grid grid-cols-2 gap-2">
            {recipes.map(recipe => (
              <button
                key={recipe.id}
                onClick={() => toggleRecipe(recipe.id)}
                className={`p-3 text-left border rounded-lg transition-colors ${
                  selectedRecipes.includes(recipe.id)
                    ? 'border-green-600 bg-green-50 text-green-800'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {recipe.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <label className="font-medium">Add Items Manually</label>
        <div className="flex gap-2">
          <input
            value={manualItem}
            onChange={e => setManualItem(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addManualItem()}
            placeholder="Add an item..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <button onClick={addManualItem} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
            Add
          </button>
        </div>
      </div>

      {items.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-4">
          <h3 className="font-medium">Items ({items.length})</h3>
          {Object.entries(
            items.reduce<Record<string, GroceryItem[]>>((acc, item) => {
              const cat = item.category || 'Other'
              if (!acc[cat]) acc[cat] = []
              acc[cat].push(item)
              return acc
            }, {})
          ).map(([category, catItems]) => (
            <div key={category}>
              <p className="text-xs text-gray-500 uppercase font-medium tracking-wide mb-1">{category}</p>
              {catItems.map((item) => {
                const globalIdx = items.indexOf(item)
                return (
                  <div key={globalIdx} className="flex items-center justify-between py-1">
                    <span>{item.ingredient} {item.amount ? `${item.amount} ${item.unit}` : ''}</span>
                    <div className="flex items-center gap-2">
                      {item.fromRecipe && <span className="text-xs text-gray-400">{item.fromRecipe}</span>}
                      <button onClick={() => removeItem(globalIdx)} className="text-red-400 hover:text-red-600 text-sm">✕</button>
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      )}

      <button
        onClick={save}
        disabled={saving || items.length === 0}
        className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
      >
        {saving ? 'Creating...' : `Create List (${items.length} items)`}
      </button>
    </div>
  )
}
