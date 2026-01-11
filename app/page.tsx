import Link from 'next/link'
import { Sparkles, Zap, Globe, Shield } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary-600" />
            <span className="font-bold text-xl">BlogGenius AI</span>
          </div>
          <div className="flex gap-4">
            <Link
              href="/login"
              className="px-4 py-2 text-gray-600 hover:text-gray-900 transition"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
            >
              Start Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
            Generate Blog Posts with AI in Seconds
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Just enter a topic and get SEO-optimized, high-quality blog posts instantly.
            <br />
            Save hours of writing time and scale your content production.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary-600 text-white text-lg font-semibold rounded-lg hover:bg-primary-700 transition shadow-lg hover:shadow-xl"
          >
            <Sparkles className="w-5 h-5" />
            Try 3 Free Posts
          </Link>
          <p className="mt-4 text-gray-500">No credit card required</p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Zap className="w-8 h-8 text-yellow-500" />}
              title="Lightning Fast"
              description="Get a complete blog post in seconds. Just enter your topic and let AI do the rest."
            />
            <FeatureCard
              icon={<Globe className="w-8 h-8 text-blue-500" />}
              title="Multiple Languages"
              description="Generate content in English and Korean. Perfect for global audiences."
            />
            <FeatureCard
              icon={<Shield className="w-8 h-8 text-green-500" />}
              title="SEO Optimized"
              description="Every post is structured for search engines to help you rank higher and get more traffic."
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Simple Pricing</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <PricingCard
              title="Free"
              price="$0"
              features={['3 blog posts', 'Basic tones', 'English & Korean']}
              buttonText="Get Started"
              buttonLink="/register"
              highlighted={false}
            />
            <PricingCard
              title="Pro"
              price="$15"
              period="/mo"
              features={[
                'Unlimited posts',
                'All writing tones',
                'English & Korean',
                'Priority support',
                'Post history',
              ]}
              buttonText="Go Pro"
              buttonLink="/register"
              highlighted={true}
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t">
        <div className="max-w-6xl mx-auto text-center text-gray-500">
          <p>&copy; 2024 BlogGenius AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="p-6 rounded-xl border bg-gray-50 hover:shadow-lg transition">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  )
}

function PricingCard({
  title,
  price,
  period,
  features,
  buttonText,
  buttonLink,
  highlighted,
}: {
  title: string
  price: string
  period?: string
  features: string[]
  buttonText: string
  buttonLink: string
  highlighted: boolean
}) {
  return (
    <div
      className={`p-8 rounded-xl border-2 ${
        highlighted
          ? 'border-primary-600 bg-primary-50 shadow-xl'
          : 'border-gray-200 bg-white'
      }`}
    >
      <h3 className="text-2xl font-bold mb-2">{title}</h3>
      <div className="mb-6">
        <span className="text-4xl font-bold">{price}</span>
        {period && <span className="text-gray-500">{period}</span>}
      </div>
      <ul className="mb-8 space-y-3">
        {features.map((feature, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="text-green-500">✓</span>
            {feature}
          </li>
        ))}
      </ul>
      <Link
        href={buttonLink}
        className={`block w-full py-3 text-center rounded-lg font-semibold transition ${
          highlighted
            ? 'bg-primary-600 text-white hover:bg-primary-700'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }`}
      >
        {buttonText}
      </Link>
    </div>
  )
}
