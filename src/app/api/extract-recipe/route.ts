import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const url = body.url || ''

  // Mock extraction - in production this would call OpenAI
  const isYouTube = url.includes('youtube') || url.includes('youtu.be')
  const isInstagram = url.includes('instagram')

  await new Promise(resolve => setTimeout(resolve, 1500)) // simulate API delay

  return NextResponse.json({
    name: isYouTube ? 'Pasta Carbonara' : isInstagram ? 'Avocado Toast' : 'Classic Recipe',
    cuisine: isYouTube ? 'Italian' : 'American',
    tags: ['Dinner', 'Easy'],
    prepTime: 10,
    cookTime: 20,
    servings: 4,
    ingredients: [
      { name: 'Spaghetti', amount: 400, unit: 'g' },
      { name: 'Eggs', amount: 4, unit: 'pieces' },
      { name: 'Pecorino Romano', amount: 100, unit: 'g' },
      { name: 'Guanciale', amount: 200, unit: 'g' },
      { name: 'Black pepper', amount: 1, unit: 'tsp' }
    ],
    prepSteps: [
      'Bring a large pot of salted water to boil',
      'In a bowl, whisk eggs with grated cheese',
      'Cut guanciale into small cubes'
    ],
    cookSteps: [
      'Cook pasta until al dente',
      'Fry guanciale until crispy',
      'Remove pan from heat, add pasta',
      'Add egg mixture and toss quickly',
      'Serve immediately with extra cheese'
    ],
    sourceType: isYouTube ? 'youtube' : isInstagram ? 'instagram' : 'manual',
    sourceUrl: url
  })
}
