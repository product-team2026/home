import Link from 'next/link'

export default function Home() {
  return (
    <div className="space-y-8">
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Your Personal Cookbook</h1>
        <p className="text-xl text-gray-600 mb-8">Save recipes, manage groceries, and get smart suggestions</p>
        <div className="flex gap-4 justify-center">
          <Link href="/cookbook/add" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700">
            Add Recipe
          </Link>
          <Link href="/grocery/create" className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700">
            Create Grocery List
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/cookbook" className="block p-6 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow">
          <div className="text-3xl mb-3">📚</div>
          <h2 className="text-xl font-semibold mb-2">Cookbook</h2>
          <p className="text-gray-600">Browse and manage your recipe collection</p>
        </Link>
        <Link href="/grocery" className="block p-6 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow">
          <div className="text-3xl mb-3">🛒</div>
          <h2 className="text-xl font-semibold mb-2">Grocery Lists</h2>
          <p className="text-gray-600">Create and manage shopping lists</p>
        </Link>
        <Link href="/suggest" className="block p-6 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow">
          <div className="text-3xl mb-3">✨</div>
          <h2 className="text-xl font-semibold mb-2">Recipe Suggest</h2>
          <p className="text-gray-600">Find recipes based on what you have</p>
        </Link>
      </div>
    </div>
  )
}
