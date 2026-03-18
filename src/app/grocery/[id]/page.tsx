'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface GroceryItem {
  ingredient: string
  amount: number
  unit: string
  checked: boolean
  fromRecipe: string
  category: string
}

interface GroceryList {
  id: string
  name: string
  items: string
  createdAt: string
}

export default function GroceryListDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [list, setList] = useState<GroceryList | null>(null)
  const [items, setItems] = useState<GroceryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch(`/api/grocery-lists/${id}`)
      .then(r => r.json())
      .then(data => {
        setList(data)
        setItems(JSON.parse(data.items || '[]'))
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  const toggleItem = async (index: number) => {
    const updated = items.map((item, i) =>
      i === index ? { ...item, checked: !item.checked } : item
    )
    setItems(updated)
    setSaving(true)
    await fetch(`/api/grocery-lists/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: updated })
    })
    setSaving(false)
  }

  const deleteList = async () => {
    if (!confirm('Delete this grocery list?')) return
    await fetch(`/api/grocery-lists/${id}`, { method: 'DELETE' })
    router.push('/grocery')
  }

  if (loading) return <div className="text-center py-12 text-gray-500">Loading...</div>
  if (!list) return (
    <div className="text-center py-12">
      <p className="text-gray-500 mb-4">List not found</p>
      <Link href="/grocery" className="text-green-600 hover:underline">Back to grocery lists</Link>
    </div>
  )

  const checked = items.filter(i => i.checked).length
  const categorized = items.reduce<Record<string, Array<{ item: GroceryItem; index: number }>>>((acc, item, index) => {
    const cat = item.category || 'Other'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push({ item, index })
    return acc
  }, {})

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/grocery" className="text-green-600 hover:underline text-sm mb-1 inline-block">
            ← Back to lists
          </Link>
          <h1 className="text-3xl font-bold">{list.name}</h1>
          <p className="text-gray-500 text-sm mt-1">
            {checked}/{items.length} items checked
            {saving && <span className="ml-2 text-gray-400">Saving...</span>}
          </p>
        </div>
        <button
          onClick={deleteList}
          className="text-red-500 hover:text-red-700 text-sm font-medium px-3 py-1 border border-red-200 rounded-lg hover:bg-red-50"
        >
          Delete
        </button>
      </div>

      {/* Progress bar */}
      {items.length > 0 && (
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-green-500 h-2 rounded-full transition-all"
            style={{ width: `${(checked / items.length) * 100}%` }}
          />
        </div>
      )}

      {items.length === 0 ? (
        <div className="text-center py-12 text-gray-500">This list is empty</div>
      ) : (
        <div className="space-y-6">
          {Object.entries(categorized).map(([category, entries]) => (
            <div key={category}>
              <h3 className="font-medium text-gray-500 uppercase text-xs tracking-wide mb-3">{category}</h3>
              <div className="space-y-2">
                {entries.map(({ item, index }) => (
                  <label
                    key={index}
                    className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggleItem(index)}
                      className="w-5 h-5 accent-green-600 rounded"
                    />
                    <span className={`flex-1 font-medium ${item.checked ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                      {item.ingredient}
                      {(item.amount > 0 || item.unit) && (
                        <span className="font-normal text-gray-500 ml-2 text-sm">
                          {item.amount > 0 ? item.amount : ''} {item.unit}
                        </span>
                      )}
                    </span>
                    {item.fromRecipe && (
                      <span className="text-xs text-gray-400 italic">{item.fromRecipe}</span>
                    )}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {checked === items.length && items.length > 0 && (
        <div className="text-center py-6 bg-green-50 rounded-xl border border-green-200">
          <p className="text-2xl mb-1">🎉</p>
          <p className="text-green-700 font-medium">All items checked! Happy shopping!</p>
        </div>
      )}
    </div>
  )
}
