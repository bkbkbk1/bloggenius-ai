import 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email?: string | null
      name?: string | null
      image?: string | null
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
  }
}

export interface GenerateRequest {
  topic: string
  tone: 'professional' | 'casual' | 'friendly' | 'formal'
  language: 'ko' | 'en'
  length: 'short' | 'medium' | 'long'
}

export interface UserPlan {
  plan: 'free' | 'pro'
  credits: number
  stripeSubscriptionId?: string | null
}
