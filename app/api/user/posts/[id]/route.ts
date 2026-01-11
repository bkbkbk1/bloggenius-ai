import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import prisma from '@/lib/prisma'
import { authOptions } from '@/lib/auth'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 })
    }

    const post = await prisma.post.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    })

    if (!post) {
      return NextResponse.json({ error: '포스트를 찾을 수 없습니다' }, { status: 404 })
    }

    return NextResponse.json({ post })
  } catch (error) {
    console.error('Post fetch error:', error)
    return NextResponse.json(
      { error: '포스트를 가져오는 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 })
    }

    const post = await prisma.post.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    })

    if (!post) {
      return NextResponse.json({ error: '포스트를 찾을 수 없습니다' }, { status: 404 })
    }

    await prisma.post.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: '포스트가 삭제되었습니다' })
  } catch (error) {
    console.error('Post delete error:', error)
    return NextResponse.json(
      { error: '포스트 삭제 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}
