import { Brain, Network, Coins, Bot } from 'lucide-react';
import type { AgentCapability } from '@/types/agent';

// Topics the agent focuses on in chat. Agents cannot act on them.
export const SUPPORTED_CAPABILITIES: AgentCapability[] = [
  { id: 'trade', name: 'Trading', icon: Coins },
  { id: 'analyze', name: 'Market Analysis', icon: Brain },
  { id: 'automate', name: 'Task Automation', icon: Bot },
  { id: 'interact', name: 'Social & Community', icon: Network },
];

export const AGENT_AVATARS = [1, 2, 3, 4, 5, 6].map((n) => `/profiles/p${n}.webp`);
