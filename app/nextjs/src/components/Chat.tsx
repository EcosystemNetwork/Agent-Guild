// src/components/Chat.tsx
"use client";

import React, { useState } from 'react';
import { Loader2, MessageSquare } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
import { useWalletSession } from "@/hooks/use-wallet-session";
import { cn } from "@/lib/utils";
import type { Agent } from '@/types/agent';

interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: Date;
  pending?: boolean;
}

interface ChatProps {
  agent: Agent;
  className?: string;
}

const Chat = ({ agent, className }: ChatProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const signIn = useWalletSession();

  const scrollToBottom = () => {
    setTimeout(() => {
      const chatContainer = document.getElementById('chat-container');
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }, 100);
  };

  const handleMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentMessage.trim()) return;

    const generateMessageId = () => Math.random().toString(36).substring(7);

    const userMessage: ChatMessage = {
      id: generateMessageId(),
      role: 'user',
      content: currentMessage,
      timestamp: new Date()
    };

    const pendingMessage: ChatMessage = {
      id: generateMessageId(),
      role: 'agent',
      content: '...',
      timestamp: new Date(),
      pending: true
    };

    setMessages(prev => [...prev, userMessage, pendingMessage]);
    setCurrentMessage('');
    setIsLoading(true);
    scrollToBottom();

    try {
      await signIn();
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: currentMessage,
          agentContext: {
            name: agent.name,
            capabilities: agent.capabilities,
            behavior: agent.behavior
          }
        })
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to get response');
      }

      const agentMessage: ChatMessage = {
        id: generateMessageId(),
        role: 'agent',
        content: data.message,
        timestamp: new Date()
      };

      setMessages(prev => [...prev.slice(0, -1), agentMessage]);
      scrollToBottom();

    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to get response",
        variant: "destructive"
      });

      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("h-[500px] flex flex-col", className)}>
      <div 
        id="chat-container"
        className="flex-1 bg-zinc-900/50 p-4 rounded-lg overflow-y-auto mb-4 space-y-4"
      >
        <div className="text-center p-4 mb-4">
          <div className="inline-block bg-zinc-800/50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-white mb-2">
              Chat with {agent.name}
            </h3>
            <p className="text-sm text-zinc-400">
              Connect your wallet to chat. Replies are AI-generated, are not financial
              advice, and use no live market data.
            </p>
          </div>
        </div>

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "flex",
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            )}
          >
            <div 
              className={cn(
                "max-w-[80%]",
                msg.role === 'user' ? 'ml-12' : 'mr-12'
              )}
            >
              <div
                className={cn(
                  "p-3 rounded-lg",
                  msg.role === 'user' 
                    ? 'bg-[#FFD700] text-black' 
                    : 'bg-zinc-800 text-white',
                  msg.pending && 'animate-pulse'
                )}
              >
                {msg.content}
              </div>
              
              <div className="flex items-center gap-2 mt-1 text-xs text-zinc-500">
                <span>{msg.timestamp.toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleMessageSubmit} className="flex gap-2">
        <Input
          value={currentMessage}
          onChange={(e) => setCurrentMessage(e.target.value)}
          aria-label="Message"
          maxLength={2000}
          placeholder={`Message ${agent.name}...`}
          className="flex-1 bg-[#111111] border-zinc-800 text-white"
          disabled={isLoading}
        />
        <Button 
          type="submit"
          aria-label="Send message"
          className={cn(
            "bg-[#FFD700] hover:bg-[#FFC700] text-black",
            "transition-all duration-200",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <MessageSquare className="w-4 h-4" />
          )}
        </Button>
      </form>
    </div>
  );
};

export default Chat;