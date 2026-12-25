// src/app/page.tsx
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from "@/components/ui/card";
import { ParallaxHero } from "@/components/parallax-hero";
import { BLOCKCHAIN_CONSTANTS } from '@/constants/blockchain';
import { RUNEREUM_NFT_ADDRESS } from '@/constants/contracts';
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
      title: "Build an Agent",
      description: "Give an agent a name, a portrait and a personality. It is saved in your browser.",
      delay: 0
    },
    {
      icon: Cpu,
      title: "Chat With It",
      description: "Ask about smart contracts, gas costs and DeFi. Agents explain; they never trade.",
      delay: 100
    },
    {
      icon: Wallet,
      title: "Mint an Agent NFT",
      description: "Sign in with your wallet and mint a collectible agent on the Base Sepolia testnet.",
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
            alt=""
            fill
            className="object-cover"
            priority
            quality={80}
            sizes="100vw"
          />
        }
      >
        <h1 className="brand-text text-5xl sm:text-7xl md:text-8xl mb-6 animate-float">
          <span className="gradient-text">Runereum</span>
        </h1>
        <p className="text-xl md:text-2xl max-w-3xl mx-auto mb-8 leading-relaxed text-white/90 animate-fade-up">
          Create AI agents, chat with them, and mint one on testnet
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
            What You Can Do
          </h2>
          
          <div className="feature-grid">
            {features.map((feature, i) => (
              <Card 
                key={i} 
                className="bg-[#111111] border-zinc-800 animate-fade-up"
                style={{ animationDelay: `${feature.delay}ms` }}
              >
                <CardContent className="p-8">
  <feature.icon className="w-12 h-12 mb-6 text-[#FFD700]" />
  <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>
  <p className="text-zinc-400 leading-relaxed text-base">{feature.description}</p>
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
              Built at ETHGlobal Bangkok 2024. Runs on the Base Sepolia testnet; contracts are unaudited.
            </p>
            <a
              href="https://ethglobal.com/showcase/runereum-szqfy"
              className="text-[#FFD700] hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              View the project showcase
            </a>
            <a
              href={`${BLOCKCHAIN_CONSTANTS.BASE_SEPOLIA.EXPLORER_URL}/address/${RUNEREUM_NFT_ADDRESS}`}
              className="ml-6 text-[#FFD700] hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              NFT contract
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