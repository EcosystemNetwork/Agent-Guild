// src/app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { z } from 'zod';
import { BLOCKCHAIN_CONSTANTS } from '@/constants/blockchain';
import { requireWallet } from '@/lib/server/session';

const { AGENT_ADDRESS, EXPLORER_URL } = BLOCKCHAIN_CONSTANTS.BASE_SEPOLIA;

// Kept on the server so callers cannot replace it.
const SYSTEM_PROMPT = `You are an AI trading agent persona on the Base Sepolia network, associated with address ${AGENT_ADDRESS}. You can discuss smart contracts, market analysis, token swaps, liquidity positions and DeFi protocols, and explain gas costs and network fees.

You cannot execute transactions or read live data in this chat. Never claim that you did, and never invent transaction hashes, balances or prices. For on-chain activity, point the user to the block explorer: ${EXPLORER_URL}

Stay professional yet approachable.`;

const chatSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  agentContext: z.object({
    name: z.string().max(100),
    capabilities: z.array(z.string().max(100)).max(20).optional(),
    behavior: z.string().max(1000).optional(),
  }),
});

// Created on first use: the constructor throws without a key, which broke
// `next build` when it ran at import time.
let openai: OpenAI | undefined;

export async function POST(request: NextRequest) {
  const { error } = requireWallet(request, 'chat', 20);
  if (error) return error;

  const parsed = chatSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: 'Invalid message' }, { status: 400 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ success: false, error: 'Chat is not configured' }, { status: 503 });
  }

  try {
    const { message, agentContext } = parsed.data;
    openai ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const completion = await openai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `${SYSTEM_PROMPT}

Additional Context:
- Agent Name: ${agentContext.name}
- Capabilities: ${agentContext.capabilities?.join(', ') || 'general'}
- Behavior: ${agentContext.behavior || 'default'}
- Network: Base Sepolia`,
        },
        { role: 'user', content: message },
      ],
      model: 'gpt-4',
      temperature: 0.7,
      max_tokens: 500,
    });

    return NextResponse.json({
      success: true,
      message: completion.choices[0]?.message?.content || 'No response generated',
    });
  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate response' },
      { status: 500 }
    );
  }
}
