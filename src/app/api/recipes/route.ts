import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const recipes = await prisma.recipe.findMany({
    orderBy: { createdAt: 'desc' }
  })
  return NextResponse.json(recipes)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const recipe = await prisma.recipe.create({
    data: {
      name: body.name,
      cuisine: body.cuisine || '',
      tags: JSON.stringify(body.tags || []),
      prepTime: body.prepTime || 0,
      cookTime: body.cookTime || 0,
      servings: body.servings || 4,
      ingredients: JSON.stringify(body.ingredients || []),
      prepSteps: JSON.stringify(body.prepSteps || []),
      cookSteps: JSON.stringify(body.cookSteps || []),
      sourceUrl: body.sourceUrl,
      sourceType: body.sourceType || 'manual',
      imageUrl: body.imageUrl,
    }
  })
  return NextResponse.json(recipe)
}
