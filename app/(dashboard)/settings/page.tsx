'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Crown, Loader2, Check } from 'lucide-react'
import { PLANS } from '@/lib/stripe'

interface UserData {
  email: string
  name: string
  plan: string
  credits: number
  postsCount: number
  createdAt: string
}

export default function SettingsPage() {
  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUser()
  }, [])

  const fetchUser = async () => {
    try {
      const res = await fetch('/api/user')
      const data = await res.json()
      setUser(data.user)
    } catch {
      toast.error('Failed to load user data')
    } finally {
      setLoading(false)
    }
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

  const handleManageSubscription = async () => {
    try {
      const res = await fetch('/api/stripe/portal', { method: 'POST' })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        toast.error(data.error || 'Could not open portal')
      }
    } catch {
      toast.error('Error opening subscription portal')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      {/* Account Info */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Account Info</h2>
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-500">Name</span>
            <span className="font-medium">{user.name}</span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-500">Email</span>
            <span className="font-medium">{user.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-500">Joined</span>
            <span className="font-medium">
              {new Date(user.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-500">Posts created</span>
            <span className="font-medium">{user.postsCount}</span>
          </div>
        </div>
      </div>

      {/* Subscription Info */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Subscription Plan</h2>

        <div className="flex items-center gap-3 mb-6">
          {user.plan === 'pro' ? (
            <span className="flex items-center gap-2 text-yellow-600 bg-yellow-50 px-4 py-2 rounded-full">
              <Crown className="w-5 h-5" />
              <span className="font-semibold">Pro Plan</span>
            </span>
          ) : (
            <span className="text-gray-600 bg-gray-100 px-4 py-2 rounded-full font-medium">
              Free Plan
            </span>
          )}
          {user.plan === 'free' && (
            <span className="text-sm text-gray-500">
              Credits left: {user.credits}
            </span>
          )}
        </div>

        {/* Plan Comparison */}
        <div className="grid md:grid-cols-2 gap-4">
          <div
            className={`p-4 rounded-lg border-2 ${
              user.plan === 'free' ? 'border-primary-500' : 'border-gray-200'
            }`}
          >
            <h3 className="font-semibold mb-2">Free</h3>
            <p className="text-2xl font-bold mb-4">$0</p>
            <ul className="space-y-2 text-sm">
              {PLANS.free.features.map((f, i) => (
                <li key={i} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          <div
            className={`p-4 rounded-lg border-2 ${
              user.plan === 'pro' ? 'border-yellow-500' : 'border-gray-200'
            }`}
          >
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              Pro <Crown className="w-4 h-4 text-yellow-500" />
            </h3>
            <p className="text-2xl font-bold mb-4">
              $15<span className="text-sm font-normal text-gray-500">/mo</span>
            </p>
            <ul className="space-y-2 text-sm">
              {PLANS.pro.features.map((f, i) => (
                <li key={i} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {user.plan === 'free' ? (
          <button
            onClick={handleUpgrade}
            className="mt-6 w-full py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition"
          >
            Upgrade to Pro
          </button>
        ) : (
          <button
            onClick={handleManageSubscription}
            className="mt-6 w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition"
          >
            Manage Subscription
          </button>
        )}
      </div>
    </div>
  )
}
