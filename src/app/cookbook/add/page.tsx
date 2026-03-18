'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const ALL_TAGS = [
  'Italian', 'Mexican', 'Chinese', 'Japanese', 'Thai', 'Indian', 'Mediterranean', 'French', 'Korean', 'Vietnamese', 'American', 'Middle Eastern',
  'Breakfast', 'Brunch', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Appetizer', 'Side Dish',
  'Vegetarian', 'Vegan', 'Keto', 'Gluten-Free', 'Dairy-Free', 'Low-Carb', 'Paleo',
  'Easy', 'Medium', 'Hard',
  'Chicken', 'Beef', 'Pork', 'Seafood', 'Tofu', 'Eggs', 'Plant-Based',
  'Weeknight', 'Weekend', 'Holiday', 'Party', 'Meal Prep'
]

interface Ingredient {
  name: string
  amount: string
  unit: string
}

export default function AddRecipePage() {
  const router = useRouter()
  const [mode, setMode] = useState<'url' | 'manual'>('url')
  const [url, setUrl] = useState('')
  const [extracting, setExtracting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [extracted, setExtracted] = useState(false)

  const [name, setName] = useState('')
  const [cuisine, setCuisine] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [prepTime, setPrepTime] = useState('')
  const [cookTime, setCookTime] = useState('')
  const [servings, setServings] = useState('4')
  const [ingredients, setIngredients] = useState<Ingredient[]>([{ name: '', amount: '', unit: '' }])
  const [prepSteps, setPrepSteps] = useState<string[]>([''])
  const [cookSteps, setCookSteps] = useState<string[]>([''])
  const [sourceType, setSourceType] = useState<string>('manual')
  const [sourceUrl, setSourceUrl] = useState<string>('')

  const extractFromUrl = async () => {
    if (!url) return
    setExtracting(true)
    try {
      const res = await fetch('/api/extract-recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      })
      const data = await res.json()
      setName(data.name || '')
      setCuisine(data.cuisine || '')
      setSelectedTags(data.tags || [])
      setPrepTime(String(data.prepTime || ''))
      setCookTime(String(data.cookTime || ''))
      setServings(String(data.servings || 4))
      setIngredients(data.ingredients?.map((i: { name: string; amount: number; unit: string }) => ({ ...i, amount: String(i.amount) })) || [{ name: '', amount: '', unit: '' }])
      setPrepSteps(data.prepSteps?.length ? data.prepSteps : [''])
      setCookSteps(data.cookSteps?.length ? data.cookSteps : [''])
      setSourceType(data.sourceType || 'manual')
      setSourceUrl(url)
      setExtracted(true)
      setMode('manual')
    } finally {
      setExtracting(false)
    }
  }

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    )
  }

  const save = async () => {
    if (!name.trim()) return alert('Recipe name is required')
    setSaving(true)
    try {
      const res = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          cuisine,
          tags: selectedTags,
          prepTime: parseInt(prepTime) || 0,
          cookTime: parseInt(cookTime) || 0,
          servings: parseInt(servings) || 4,
          ingredients: ingredients.filter(i => i.name).map(i => ({ ...i, amount: parseFloat(i.amount) || 0 })),
          prepSteps: prepSteps.filter(s => s.trim()),
          cookSteps: cookSteps.filter(s => s.trim()),
          sourceType,
          sourceUrl: sourceUrl || undefined
        })
      })
      const recipe = await res.json()
      router.push(`/cookbook/${recipe.id}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">Add Recipe</h1>

      <div className="flex gap-4 border-b border-gray-200">
        <button
          onClick={() => setMode('url')}
          className={`pb-2 font-medium ${mode === 'url' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
        >
          Import from URL
        </button>
        <button
          onClick={() => setMode('manual')}
          className={`pb-2 font-medium ${mode === 'manual' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
        >
          Manual Entry
        </button>
      </div>

      {mode === 'url' && (
        <div className="space-y-4">
          <p className="text-gray-600">Paste an Instagram or YouTube URL to auto-extract the recipe</p>
          <div className="flex gap-2">
            <input
              type="url"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://instagram.com/... or https://youtube.com/..."
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={extractFromUrl}
              disabled={!url || extracting}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {extracting ? 'Extracting...' : 'Extract'}
            </button>
          </div>
          {extracting && (
            <div className="text-center py-8 text-gray-500">
              <div className="text-2xl mb-2">🤖</div>
              <p>Extracting recipe with AI...</p>
            </div>
          )}
        </div>
      )}

      {(mode === 'manual' || extracted) && (
        <div className="space-y-6">
          {extracted && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-green-800">
              ✓ Recipe extracted! Review and edit below.
            </div>
          )}

          <div className="space-y-2">
            <label className="font-medium">Recipe Name *</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g., Pasta Carbonara"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="font-medium">Cuisine</label>
            <input
              value={cuisine}
              onChange={e => setCuisine(e.target.value)}
              placeholder="e.g., Italian"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="font-medium">Prep Time (min)</label>
              <input type="number" value={prepTime} onChange={e => setPrepTime(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
            </div>
            <div className="space-y-2">
              <label className="font-medium">Cook Time (min)</label>
              <input type="number" value={cookTime} onChange={e => setCookTime(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
            </div>
            <div className="space-y-2">
              <label className="font-medium">Servings</label>
              <input type="number" value={servings} onChange={e => setServings(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-medium">Tags</label>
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
          </div>

          <div className="space-y-2">
            <label className="font-medium">Ingredients</label>
            {ingredients.map((ing, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={ing.name}
                  onChange={e => setIngredients(prev => prev.map((item, idx) => idx === i ? { ...item, name: e.target.value } : item))}
                  placeholder="Ingredient"
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  value={ing.amount}
                  onChange={e => setIngredients(prev => prev.map((item, idx) => idx === i ? { ...item, amount: e.target.value } : item))}
                  placeholder="Amount"
                  className="w-24 border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  value={ing.unit}
                  onChange={e => setIngredients(prev => prev.map((item, idx) => idx === i ? { ...item, unit: e.target.value } : item))}
                  placeholder="Unit"
                  className="w-24 border border-gray-300 rounded-lg px-3 py-2"
                />
                <button onClick={() => setIngredients(prev => prev.filter((_, idx) => idx !== i))} className="text-red-500 px-2">×</button>
              </div>
            ))}
            <button
              onClick={() => setIngredients(prev => [...prev, { name: '', amount: '', unit: '' }])}
              className="text-blue-600 hover:underline text-sm"
            >
              + Add ingredient
            </button>
          </div>

          <div className="space-y-2">
            <label className="font-medium">Prep Steps</label>
            {prepSteps.map((step, i) => (
              <div key={i} className="flex gap-2 items-start">
                <span className="text-gray-500 mt-2 text-sm w-6">{i + 1}.</span>
                <textarea
                  value={step}
                  onChange={e => setPrepSteps(prev => prev.map((s, idx) => idx === i ? e.target.value : s))}
                  placeholder="Prep step..."
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 resize-none"
                  rows={2}
                />
                <button onClick={() => setPrepSteps(prev => prev.filter((_, idx) => idx !== i))} className="text-red-500 px-2 mt-2">×</button>
              </div>
            ))}
            <button onClick={() => setPrepSteps(prev => [...prev, ''])} className="text-blue-600 hover:underline text-sm">
              + Add step
            </button>
          </div>

          <div className="space-y-2">
            <label className="font-medium">Cook Steps</label>
            {cookSteps.map((step, i) => (
              <div key={i} className="flex gap-2 items-start">
                <span className="text-gray-500 mt-2 text-sm w-6">{i + 1}.</span>
                <textarea
                  value={step}
                  onChange={e => setCookSteps(prev => prev.map((s, idx) => idx === i ? e.target.value : s))}
                  placeholder="Cook step..."
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 resize-none"
                  rows={2}
                />
                <button onClick={() => setCookSteps(prev => prev.filter((_, idx) => idx !== i))} className="text-red-500 px-2 mt-2">×</button>
              </div>
            ))}
            <button onClick={() => setCookSteps(prev => [...prev, ''])} className="text-blue-600 hover:underline text-sm">
              + Add step
            </button>
          </div>

          <button
            onClick={save}
            disabled={saving}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Recipe'}
          </button>
        </div>
      )}
    </div>
  )
}
