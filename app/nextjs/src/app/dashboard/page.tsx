"use client";

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Bot, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAgents } from '@/hooks/use-agents';

export default function Dashboard() {
  const agents = useAgents();
  const [searchTerm, setSearchTerm] = useState('');

  const query = searchTerm.trim().toLowerCase();
  const filteredAgents = (agents ?? []).filter(({ name, ticker }) =>
    `${name} ${ticker}`.toLowerCase().includes(query)
  );

  return (
    <div className="min-h-screen p-4 sm:p-8 bg-[#0A0A0A]">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 brand-text">Your Agents</h1>
          <p className="text-zinc-400">Saved in this browser only</p>
        </div>
        <Button asChild className="bg-[#FFD700] hover:bg-[#FFC700] text-black font-bold px-6">
          <Link href="/dashboard/agent-control?new=1">
            <Plus className="mr-2 h-4 w-4" />
            New Agent
          </Link>
        </Button>
      </div>

      {agents?.length === 0 && (
        <div className="rounded-xl border border-zinc-800 bg-[#111111] px-6 py-16 text-center">
          <Bot className="w-12 h-12 text-zinc-500 mx-auto mb-4" />
          <h2 className="text-lg font-medium text-white">No agents yet</h2>
          <p className="text-sm text-zinc-400 mt-2">
            Create one, describe how it should behave, then chat with it.
          </p>
        </div>
      )}

      {agents && agents.length > 0 && (
        <>
          <Input
            aria-label="Search agents"
            placeholder="Search agents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm mb-8 bg-[#111111] border-zinc-800 text-white placeholder:text-zinc-500"
          />
          {filteredAgents.length === 0 && (
            <p className="text-zinc-400">No agents match your search.</p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAgents.map((agent) => (
              <Link
                key={agent.id}
                href={`/dashboard/agent-control?agent=${agent.id}`}
                className="rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]"
              >
                <Card className="h-full bg-[#111111] border-zinc-800 overflow-hidden hover:border-[#FFD700]/50 transition-colors">
                  <div className="relative h-48">
                    <Image
                      src={agent.avatar}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <CardContent className="p-6">
                    <h2 className="text-lg font-bold text-white break-words">{agent.name}</h2>
                    <p className="text-sm text-[#FFD700] mb-4 break-words">{agent.ticker}</p>
                    <p className="text-sm text-zinc-400 line-clamp-2 break-words">{agent.behavior}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
