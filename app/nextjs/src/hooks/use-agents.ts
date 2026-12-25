"use client";

import { useSyncExternalStore } from 'react';
import { z } from 'zod';
import { AGENT_AVATARS } from '@/lib/constants/agent';
import type { Agent, AgentConfig } from '@/types/agent';

const STORAGE_KEY = 'runereum.agents.v1';
const EMPTY: Agent[] = [];

const link = z.string().optional();
const storedAgents = z.array(
  z.object({
    id: z.string(),
    createdAt: z.string(),
    name: z.string(),
    ticker: z.string(),
    behavior: z.string(),
    capabilities: z.array(z.string()),
    avatar: z.string().refine((path) => AGENT_AVATARS.includes(path)).catch(AGENT_AVATARS[0]),
    links: z.object({ twitter: link, telegram: link, youtube: link, website: link }),
  })
);

// The parsed list is cached against the raw string, so every read of unchanged
// storage returns the same array, as useSyncExternalStore requires.
let cachedRaw: string | null = null;
let cachedAgents = EMPTY;
const listeners = new Set<() => void>();

const getSnapshot = (): Agent[] => {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return cachedAgents; // storage is blocked
  }
  if (raw === cachedRaw) return cachedAgents;
  cachedRaw = raw;
  try {
    cachedAgents = raw ? storedAgents.parse(JSON.parse(raw)) : EMPTY;
  } catch {
    cachedAgents = EMPTY;
  }
  return cachedAgents;
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener('storage', listener); // changes from other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
};

/** Throws when the browser refuses to store the list. */
const save = (agents: Agent[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(agents));
  listeners.forEach((listener) => listener());
};

export const createAgent = (config: AgentConfig): Agent => {
  const agent = { ...config, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  save([...getSnapshot(), agent]);
  return agent;
};

export const updateAgent = (id: string, updates: Partial<AgentConfig>) =>
  save(getSnapshot().map((agent) => (agent.id === id ? { ...agent, ...updates } : agent)));

export const deleteAgent = (id: string) =>
  save(getSnapshot().filter((agent) => agent.id !== id));

/** Agents saved in this browser, or null until storage has been read. */
export const useAgents = () =>
  useSyncExternalStore<Agent[] | null>(subscribe, getSnapshot, () => null);
