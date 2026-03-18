import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const lists = await prisma.groceryList.findMany({
    include: { recipes: true },
    orderBy: { createdAt: 'desc' }
  })
  return NextResponse.json(lists)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const list = await prisma.groceryList.create({
    data: {
      name: body.name,
      items: JSON.stringify(body.items || []),
      recipes: {
        connect: (body.recipeIds || []).map((id: string) => ({ id }))
      }
    },
    include: { recipes: true }
  })
  return NextResponse.json(list)
}
