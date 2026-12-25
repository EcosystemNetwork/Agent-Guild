"use client";

import { Suspense, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Bot, Link as LinkIcon, MessageCircle, Plus, Trash2, Twitter, Youtube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { createAgent, deleteAgent, updateAgent, useAgents } from '@/hooks/use-agents';
import { useToast } from '@/hooks/use-toast';
import type { Agent, AgentConfig, AgentLinks } from '@/types/agent';

// Loaded on first use: the modal pulls in the form libraries
const DeployAgentModal = dynamic(
  () => import('@/components/deploy-agent-modal').then((m) => m.DeployAgentModal),
  { ssr: false }
);
const Chat = dynamic(() => import('@/components/Chat'), { ssr: false });

const PAGE = '/dashboard/agent-control';
const FIELD = 'bg-[#0A0A0A] border-zinc-800 text-white';

const LINK_FIELDS: { key: keyof AgentLinks; label: string; icon: React.ElementType }[] = [
  { key: 'twitter', label: 'Twitter URL', icon: Twitter },
  { key: 'telegram', label: 'Telegram URL', icon: MessageCircle },
  { key: 'youtube', label: 'YouTube URL', icon: Youtube },
  { key: 'website', label: 'Website URL', icon: LinkIcon },
];

function AgentEditor({ agent, onDelete }: { agent: Agent; onDelete: () => void }) {
  const { toast } = useToast();
  const [draft, setDraft] = useState(agent);
  const isDirty = JSON.stringify(draft) !== JSON.stringify(agent);
  const isValid =
    draft.name.trim().length >= 3 && draft.ticker.trim() !== '' && draft.behavior.trim().length >= 10;

  const change = (updates: Partial<AgentConfig>) => setDraft((prev) => ({ ...prev, ...updates }));

  const handleSave = () => {
    try {
      updateAgent(agent.id, draft);
      toast({ title: 'Changes saved' });
    } catch {
      toast({
        title: 'Could not save',
        description: 'Your browser is blocking storage for this site.',
        variant: 'destructive',
      });
    }
  };

  const saveBar = (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        onClick={handleSave}
        disabled={!isDirty || !isValid}
        className="bg-[#FFD700] hover:bg-[#FFC700] text-black font-bold"
      >
        Save changes
      </Button>
      {!isValid && (
        <p className="text-sm text-red-400">
          Name needs 3 characters, behavior needs 10, and a ticker is required.
        </p>
      )}
    </div>
  );

  return (
    <Card className="bg-[#111111] border-zinc-800">
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative h-16 w-16 shrink-0 rounded-full overflow-hidden">
            <Image src={agent.avatar} alt="" fill sizes="128px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-bold text-white break-words">{agent.name}</h2>
            <p className="text-sm text-[#FFD700] break-words">{agent.ticker}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Delete ${agent.name}`}
            className="text-zinc-400 hover:bg-zinc-800 hover:text-red-400"
            onClick={onDelete}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>

        <Tabs defaultValue="chat" className="space-y-4">
          <TabsList className="bg-zinc-800/50">
            <TabsTrigger value="chat">Chat</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="links">Links</TabsTrigger>
          </TabsList>

          {/* Stays mounted so switching tabs keeps the conversation */}
          <TabsContent value="chat" forceMount className="data-[state=inactive]:hidden">
            <Chat agent={agent} />
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <div>
              <label htmlFor="agent-name" className="text-sm text-zinc-400">Agent name</label>
              <Input
                id="agent-name"
                maxLength={100}
                value={draft.name}
                onChange={(e) => change({ name: e.target.value })}
                className={FIELD}
              />
            </div>
            <div>
              <label htmlFor="agent-ticker" className="text-sm text-zinc-400">Ticker</label>
              <Input
                id="agent-ticker"
                maxLength={12}
                value={draft.ticker}
                onChange={(e) => change({ ticker: e.target.value })}
                className={FIELD}
              />
            </div>
            <div>
              <label htmlFor="agent-behavior" className="text-sm text-zinc-400">
                Behavior (the agent follows this in chat)
              </label>
              <Textarea
                id="agent-behavior"
                maxLength={1000}
                value={draft.behavior}
                onChange={(e) => change({ behavior: e.target.value })}
                className={`${FIELD} min-h-32`}
              />
            </div>
            {saveBar}
          </TabsContent>

          <TabsContent value="links" className="space-y-4">
            {LINK_FIELDS.map(({ key, label, icon: Icon }) => (
              <div key={key} className="flex items-center gap-2">
                <Icon className="w-5 h-5 shrink-0 text-zinc-400" />
                <Input
                  aria-label={label}
                  placeholder={label}
                  value={draft.links[key] ?? ''}
                  onChange={(e) => change({ links: { ...draft.links, [key]: e.target.value } })}
                  className={FIELD}
                />
              </div>
            ))}
            {saveBar}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function AgentControl() {
  const agents = useAgents();
  const router = useRouter();
  const params = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');

  const isCreating = params.get('new') === '1';
  const selectedAgent = agents?.find((agent) => agent.id === params.get('agent'));

  const query = searchTerm.trim().toLowerCase();
  const filteredAgents = (agents ?? []).filter(({ name, ticker }) =>
    `${name} ${ticker}`.toLowerCase().includes(query)
  );

  const select = (id: string) => router.replace(`${PAGE}?agent=${id}`, { scroll: false });

  const handleDelete = (agent: Agent) => {
    if (!window.confirm(`Delete ${agent.name}? This cannot be undone.`)) return;
    deleteAgent(agent.id);
    router.replace(PAGE, { scroll: false });
  };

  return (
    <div className="min-h-screen p-4 sm:p-8 bg-[#0A0A0A]">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 brand-text">Agent Control</h1>
          <p className="text-zinc-400">Edit your agents and chat with them</p>
        </div>
        <Button
          className="bg-[#FFD700] hover:bg-[#FFC700] text-black font-bold px-6"
          onClick={() => router.replace(`${PAGE}?new=1`, { scroll: false })}
        >
          <Plus className="mr-2 h-4 w-4" />
          New Agent
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          {agents && agents.length > 0 && (
            <Input
              aria-label="Search agents"
              placeholder="Search agents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#111111] border-zinc-800 text-white placeholder:text-zinc-500"
            />
          )}
          {agents?.length === 0 && (
            <p className="rounded-xl border border-zinc-800 bg-[#111111] p-6 text-sm text-zinc-400">
              You have no agents yet. Create one to get started.
            </p>
          )}
          {filteredAgents.map((agent) => (
            <button
              key={agent.id}
              type="button"
              aria-pressed={selectedAgent?.id === agent.id}
              onClick={() => select(agent.id)}
              className={`flex w-full items-center gap-4 rounded-xl border bg-[#111111] p-4 text-left transition-colors hover:border-[#FFD700]/50 ${
                selectedAgent?.id === agent.id ? 'border-[#FFD700]' : 'border-zinc-800'
              }`}
            >
              <span className="relative h-12 w-12 shrink-0 rounded-full overflow-hidden">
                <Image src={agent.avatar} alt="" fill sizes="80px" className="object-cover" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-lg font-bold text-white">{agent.name}</span>
                <span className="block truncate text-sm text-[#FFD700]">{agent.ticker}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2 min-w-0">
          {selectedAgent ? (
            <AgentEditor
              key={selectedAgent.id}
              agent={selectedAgent}
              onDelete={() => handleDelete(selectedAgent)}
            />
          ) : (
            <div className="rounded-xl border border-zinc-800 bg-[#111111] px-6 py-16 text-center">
              <Bot className="w-12 h-12 text-zinc-500 mx-auto mb-4" />
              <p className="text-zinc-400">Select an agent to chat with it or edit it</p>
            </div>
          )}
        </div>
      </div>

      {isCreating && (
        <DeployAgentModal
          isOpen
          onClose={() => router.replace(PAGE, { scroll: false })}
          onCreate={(config) => select(createAgent(config).id)}
        />
      )}
    </div>
  );
}

export default function AgentControlPage() {
  return (
    <Suspense>
      <AgentControl />
    </Suspense>
  );
}
