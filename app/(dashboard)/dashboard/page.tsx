'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import ReactMarkdown from 'react-markdown'
import { Sparkles, Loader2, Copy, Download, Crown } from 'lucide-react'

interface UserData {
  plan: string
  credits: number
  postsCount: number
}

export default function DashboardPage() {
  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(false)
  const [generatedContent, setGeneratedContent] = useState('')
  const [formData, setFormData] = useState({
    topic: '',
    tone: 'professional',
    language: 'en',
    length: 'medium',
  })

  useEffect(() => {
    fetchUser()
  }, [])

  const fetchUser = async () => {
    try {
      const res = await fetch('/api/user')
      const data = await res.json()
      if (data.user) {
        setUser(data.user)
      }
    } catch (error) {
      console.error('Failed to fetch user:', error)
    }
  }

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.topic.trim()) {
      toast.error('Please enter a topic')
      return
    }

    setLoading(true)
    setGeneratedContent('')

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate')
      }

      setGeneratedContent(data.post.content)
      toast.success('Blog post generated!')
      fetchUser()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedContent)
    toast.success('Copied to clipboard')
  }

  const downloadAsMarkdown = () => {
    const blob = new Blob([generatedContent], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'blog-post.md'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Download started')
  }

  const handleUpgrade = async () => {
    try {
      const res = await fetch('/api/stripe/checkout', { method: 'POST' })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        toast.error(data.error || 'Could not start checkout')
      }
    } catch {
      toast.error('Payment error')
    }
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* Left: Input Form */}
      <div>
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">Generate Blog Post</h1>
            {user && (
              <div className="text-sm">
                {user.plan === 'pro' ? (
                  <span className="flex items-center gap-1 text-yellow-600 bg-yellow-50 px-3 py-1 rounded-full">
                    <Crown className="w-4 h-4" />
                    Pro
                  </span>
                ) : (
                  <span className="text-gray-500">
                    Credits left: <strong>{user.credits}</strong>
                  </span>
                )}
              </div>
            )}
          </div>

          <form onSubmit={handleGenerate}>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Topic *</label>
              <input
                type="text"
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                placeholder="e.g., How to improve productivity"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-2">Tone</label>
                <select
                  value={formData.tone}
                  onChange={(e) => setFormData({ ...formData, tone: e.target.value })}
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                >
                  <option value="professional">Professional</option>
                  <option value="casual">Casual</option>
                  <option value="friendly">Friendly</option>
                  <option value="formal">Formal</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Language</label>
                <select
                  value={formData.language}
                  onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                >
                  <option value="en">English</option>
                  <option value="ko">Korean</option>
                </select>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Length</label>
              <select
                value={formData.length}
                onChange={(e) => setFormData({ ...formData, length: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
              >
                <option value="short">Short (300-500 words)</option>
                <option value="medium">Medium (700-1000 words)</option>
                <option value="long">Long (1500-2000 words)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || (user?.plan === 'free' && user?.credits <= 0)}
              className="w-full py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Post
                </>
              )}
            </button>
          </form>
        </div>

        {/* Upgrade Card */}
        {user?.plan === 'free' && (
          <div className="bg-gradient-to-r from-primary-600 to-purple-600 rounded-xl p-6 text-white">
            <h3 className="text-lg font-bold mb-2">Upgrade to Pro</h3>
            <p className="text-sm opacity-90 mb-4">Get unlimited posts and all features</p>
            <button
              onClick={handleUpgrade}
              className="w-full py-2 bg-white text-primary-600 font-semibold rounded-lg hover:bg-gray-100 transition"
            >
              Upgrade for $15/mo
            </button>
          </div>
        )}
      </div>

      {/* Right: Result */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Generated Post</h2>
          {generatedContent && (
            <div className="flex gap-2">
              <button
                onClick={copyToClipboard}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition"
                title="Copy"
              >
                <Copy className="w-5 h-5" />
              </button>
              <button
                onClick={downloadAsMarkdown}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition"
                title="Download"
              >
                <Download className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Loader2 className="w-12 h-12 animate-spin mb-4" />
            <p>AI is writing your post...</p>
          </div>
        ) : generatedContent ? (
          <div className="prose max-w-none">
            <ReactMarkdown>{generatedContent}</ReactMarkdown>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Sparkles className="w-12 h-12 mb-4" />
            <p>Enter a topic and generate your blog post</p>
          </div>
        )}
      </div>
    </div>
  )
}
