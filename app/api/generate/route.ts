import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import OpenAI from 'openai'
import prisma from '@/lib/prisma'
import { authOptions } from '@/lib/auth'
import { z } from 'zod'

const generateSchema = z.object({
  topic: z.string().min(1, '주제를 입력해주세요'),
  tone: z.enum(['professional', 'casual', 'friendly', 'formal']),
  language: z.enum(['ko', 'en']),
  length: z.enum(['short', 'medium', 'long']),
})

const lengthMap = {
  short: { words: 300, korean: '300-500자' },
  medium: { words: 700, korean: '700-1000자' },
  long: { words: 1500, korean: '1500-2000자' },
}

const toneMap = {
  professional: { ko: '전문적인', en: 'professional' },
  casual: { ko: '편안한', en: 'casual' },
  friendly: { ko: '친근한', en: 'friendly' },
  formal: { ko: '격식 있는', en: 'formal' },
}

export async function POST(req: NextRequest) {
  try {
    // 인증 확인
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 })
    }

    // 사용자 정보 조회
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    })

    if (!user) {
      return NextResponse.json({ error: '사용자를 찾을 수 없습니다' }, { status: 404 })
    }

    // 크레딧 확인 (Pro 사용자는 무제한)
    if (user.plan === 'free' && user.credits <= 0) {
      return NextResponse.json(
        { error: '무료 크레딧을 모두 사용했습니다. Pro로 업그레이드해주세요.' },
        { status: 403 }
      )
    }

    // 요청 파싱
    const body = await req.json()
    const { topic, tone, language, length } = generateSchema.parse(body)

    // OpenAI API 키 확인
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API 키가 설정되지 않았습니다' },
        { status: 500 }
      )
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })

    // 프롬프트 생성
    const lengthInfo = lengthMap[length]
    const toneInfo = toneMap[tone]

    const systemPrompt = language === 'ko'
      ? `당신은 전문 블로그 작가입니다. ${toneInfo.ko} 톤으로 글을 작성합니다.
         SEO에 최적화된 블로그 포스트를 작성해주세요.
         제목은 # 으로 시작하고, 소제목은 ## 으로 작성하세요.
         글의 길이는 ${lengthInfo.korean} 정도로 작성해주세요.`
      : `You are a professional blog writer. Write in a ${toneInfo.en} tone.
         Create an SEO-optimized blog post.
         Start the title with # and use ## for subheadings.
         The article should be approximately ${lengthInfo.words} words.`

    const userPrompt = language === 'ko'
      ? `다음 주제에 대한 블로그 포스트를 작성해주세요: ${topic}`
      : `Write a blog post about: ${topic}`

    // AI 글 생성
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: length === 'long' ? 2000 : length === 'medium' ? 1000 : 500,
    })

    const generatedContent = completion.choices[0]?.message?.content || ''

    // 제목 추출 (첫 번째 # 라인)
    const titleMatch = generatedContent.match(/^#\s+(.+)$/m)
    const title = titleMatch ? titleMatch[1] : topic

    // 포스트 저장
    const post = await prisma.post.create({
      data: {
        title,
        content: generatedContent,
        topic,
        tone,
        language,
        wordCount: generatedContent.length,
        userId: user.id,
      },
    })

    // 무료 사용자 크레딧 차감
    if (user.plan === 'free') {
      await prisma.user.update({
        where: { id: user.id },
        data: { credits: user.credits - 1 },
      })
    }

    return NextResponse.json({
      post: {
        id: post.id,
        title: post.title,
        content: post.content,
        createdAt: post.createdAt,
      },
      remainingCredits: user.plan === 'free' ? user.credits - 1 : 'unlimited',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error('Generate error:', error)
    return NextResponse.json(
      { error: '글 생성 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}
