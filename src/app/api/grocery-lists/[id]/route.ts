import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const list = await prisma.groceryList.findUnique({
    where: { id: params.id },
    include: { recipes: true }
  })
  if (!list) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(list)
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await request.json()
  const list = await prisma.groceryList.update({
    where: { id: params.id },
    data: { items: JSON.stringify(body.items) },
    include: { recipes: true }
  })
  return NextResponse.json(list)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  await prisma.groceryList.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
