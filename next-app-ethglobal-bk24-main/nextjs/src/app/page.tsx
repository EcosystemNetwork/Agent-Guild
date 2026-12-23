// src/app/page.tsx
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from "@/components/ui/card";
import { ParallaxHero } from "@/components/parallax-hero";
import { 
  Brain, 
  Cpu, 
  Wallet, 
  ArrowRight,
  ArrowDown
} from 'lucide-react';

// Regenerate daily so the footer year stays current
export const revalidate = 86400;

export default function Home() {
  const features = [
    {
      icon: Brain,
      title: "Agent Dashboard",
      description: "Create demo agents and edit their behavior, status and links",
      delay: 0
    },
    {
      icon: Cpu,
      title: "AI Chat",
      description: "Talk with an agent persona about contracts, gas costs and DeFi",
      delay: 100
    },
    {
      icon: Wallet,
      title: "Agent NFTs",
      description: "Sign in with your wallet and mint an agent on Base Sepolia",
      delay: 200
    }
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-black">
      {/* Hero Section */}
      <ParallaxHero
        background={
          <Image
            src="/hero.webp"
            alt="AI Agent Platform"
            fill
            className="object-cover"
            priority
            quality={80}
            sizes="100vw"
          />
        }
      >
        <h1 className="brand-text text-7xl md:text-8xl mb-6 animate-float">
          <span className="gradient-text">Runereum</span>
        </h1>
        <p className="text-xl md:text-2xl max-w-3xl mx-auto mb-8 leading-relaxed text-white/90 animate-fade-up">
          Create, Chat With & Mint AI Agents
        </p>
        <div className="flex gap-4 justify-center animate-fade-up" style={{ animationDelay: '200ms' }}>
          <Link 
            href="/dashboard" 
            className="lp-button group"
          >
            Launch App
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </Link>
          <a href="#features" className="lp-button transparent group">
            Learn More
            <ArrowDown className="w-4 h-4 ml-2 transition-transform group-hover:translate-y-1" />
          </a>
        </div>
      </ParallaxHero>

      {/* Features Section */}
      <section id="features" className="relative bg-black/95 py-32">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl md:text-5xl text-center text-white mb-16 brand-text animate-fade-up">
            What You Can Try
          </h2>
          
          <div className="feature-grid">
            {features.map((feature, i) => (
              <Card 
                key={i} 
                className="glass-card transform hover:scale-105 transition-all duration-300 animate-fade-up"
                style={{ animationDelay: `${feature.delay}ms` }}
              >
                <CardContent className="p-8 text-white backdrop-blur-lg">
  <feature.icon className="w-12 h-12 mb-6 text-[#FFD700]" />
  <h3 className="text-xl font-bold mb-3 text-black/90">{feature.title}</h3>
  <p className="text-black/80 leading-relaxed text-base">{feature.description}</p>
</CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative bg-black/95 pt-24 pb-12 border-t border-zinc-800">
        <div className="container mx-auto px-4">
          <div className="mb-12">
            <h3 className="brand-text text-2xl text-white mb-4">Runereum</h3>
            <p className="text-zinc-400 mb-4 leading-relaxed">
              An AI agent demo built at ETHGlobal Bangkok 2024
            </p>
            <a
              href="https://ethglobal.com/showcase/runereum-szqfy"
              className="text-[#FFD700] hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              View the project showcase
            </a>
          </div>
          
          <div className="border-t border-zinc-800 pt-8 text-center text-zinc-400">
            <p className="animate-fade-up">
              &copy; {new Date().getFullYear()} Runereum. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}