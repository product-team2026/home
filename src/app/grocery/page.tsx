'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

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

export default function GroceryPage() {
  const [lists, setLists] = useState<GroceryList[]>([])
  const [loading, setLoading] = useState(true)
  const [activeList, setActiveList] = useState<string | null>(null)
  const [activeItems, setActiveItems] = useState<GroceryItem[]>([])

  useEffect(() => {
    fetch('/api/grocery-lists')
      .then(r => r.json())
      .then(data => { setLists(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const openList = (list: GroceryList) => {
    setActiveList(list.id)
    setActiveItems(JSON.parse(list.items || '[]'))
  }

  const toggleItem = async (index: number) => {
    const updated = activeItems.map((item, i) =>
      i === index ? { ...item, checked: !item.checked } : item
    )
    setActiveItems(updated)
    await fetch(`/api/grocery-lists/${activeList}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: updated })
    })
  }

  const deleteList = async (id: string) => {
    if (!confirm('Delete this list?')) return
    await fetch(`/api/grocery-lists/${id}`, { method: 'DELETE' })
    setLists(prev => prev.filter(l => l.id !== id))
    if (activeList === id) { setActiveList(null); setActiveItems([]) }
  }

  const categorized = activeItems.reduce<Record<string, GroceryItem[]>>((acc, item) => {
    const cat = item.category || 'Other'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(item)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Grocery Lists</h1>
        <Link href="/grocery/create" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
          + New List
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading...</div>
      ) : lists.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No grocery lists yet</p>
          <Link href="/grocery/create" className="text-green-600 hover:underline">Create your first list</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            {lists.map(list => {
              const items = JSON.parse(list.items || '[]') as GroceryItem[]
              const checked = items.filter(i => i.checked).length
              return (
                <div key={list.id} className={`p-4 border rounded-xl cursor-pointer transition-colors ${activeList === list.id ? 'border-green-600 bg-green-50' : 'border-gray-200 bg-white hover:shadow-sm'}`}>
                  <div className="flex items-center justify-between">
                    <button onClick={() => openList(list)} className="text-left flex-1">
                      <p className="font-medium">{list.name}</p>
                      <p className="text-sm text-gray-500">{checked}/{items.length} checked</p>
                    </button>
                    <button onClick={() => deleteList(list.id)} className="text-red-400 hover:text-red-600 ml-2">✕</button>
                  </div>
                </div>
              )
            })}
          </div>

          {activeList && (
            <div className="md:col-span-2 bg-white border border-gray-200 rounded-xl p-6 space-y-4">
              <h2 className="text-xl font-semibold">{lists.find(l => l.id === activeList)?.name}</h2>
              {Object.entries(categorized).map(([category, items]) => (
                <div key={category}>
                  <h3 className="font-medium text-gray-500 uppercase text-xs tracking-wide mb-2">{category}</h3>
                  <div className="space-y-2">
                    {items.map((item) => {
                      const idx = activeItems.findIndex(i => i === item)
                      return (
                        <label key={idx} className="flex items-center gap-3 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => toggleItem(idx)}
                            className="w-4 h-4 accent-green-600"
                          />
                          <span className={`flex-1 ${item.checked ? 'line-through text-gray-400' : ''}`}>
                            {item.ingredient}
                            {(item.amount || item.unit) && (
                              <span className="text-gray-500 ml-2 text-sm">{item.amount} {item.unit}</span>
                            )}
                          </span>
                          {item.fromRecipe && (
                            <span className="text-xs text-gray-400">{item.fromRecipe}</span>
                          )}
                        </label>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
