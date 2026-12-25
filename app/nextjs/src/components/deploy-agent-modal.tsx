"use client";

import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { AGENT_AVATARS, SUPPORTED_CAPABILITIES } from '@/lib/constants/agent';
import type { AgentConfig } from '@/types/agent';
import { cn } from '@/lib/utils';

const agentSchema = z.object({
  name: z.string().trim().min(3, 'Name must be at least 3 characters').max(100),
  ticker: z.string().trim().min(1, 'Ticker is required').max(12, 'Ticker is too long'),
  behavior: z.string().trim().min(10, 'Behavior must be at least 10 characters').max(1000),
  capabilities: z.array(z.string()).min(1, 'Select at least one focus area'),
  avatar: z.string(),
});

type AgentForm = z.infer<typeof agentSchema>;

interface DeployAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (agent: AgentConfig) => void;
}

export const DeployAgentModal = ({ isOpen, onClose, onCreate }: DeployAgentModalProps) => {
  const { toast } = useToast();
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<AgentForm>({
    resolver: zodResolver(agentSchema),
    defaultValues: { name: '', ticker: '', behavior: '', capabilities: [], avatar: AGENT_AVATARS[0] },
  });
  const capabilities = watch('capabilities');
  const avatar = watch('avatar');

  const toggleCapability = (id: string) =>
    setValue(
      'capabilities',
      capabilities.includes(id) ? capabilities.filter((c) => c !== id) : [...capabilities, id],
      { shouldValidate: true }
    );

  const submit = (data: AgentForm) => {
    try {
      onCreate({ ...data, links: {} });
      toast({ title: 'Agent created', description: `${data.name} is ready to chat.` });
    } catch {
      toast({
        title: 'Could not save the agent',
        description: 'Your browser is blocking storage for this site.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-[#0A0A0A] border-zinc-800 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl brand-text text-[#FFD700]">New Agent</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Agents are chat personas saved in this browser. They cannot trade or send transactions.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(submit)} className="space-y-5">
          <fieldset>
            <legend className="mb-2 text-zinc-200 font-medium">Portrait</legend>
            <div className="grid grid-cols-6 gap-2">
              {AGENT_AVATARS.map((path, i) => (
                <button
                  key={path}
                  type="button"
                  aria-label={`Portrait ${i + 1}`}
                  aria-pressed={avatar === path}
                  onClick={() => setValue('avatar', path)}
                  className={cn(
                    'relative aspect-square overflow-hidden rounded-lg border-2',
                    avatar === path ? 'border-[#FFD700]' : 'border-transparent opacity-60 hover:opacity-100'
                  )}
                >
                  <Image src={path} alt="" fill sizes="96px" className="object-cover" />
                </button>
              ))}
            </div>
          </fieldset>

          <div className="space-y-2">
            <label htmlFor="new-name" className="text-zinc-200 font-medium">Agent name</label>
            <Input id="new-name" {...register('name')} className="bg-[#111111] border-zinc-700 text-white" />
            {errors.name && <p className="text-red-400 text-sm">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor="new-ticker" className="text-zinc-200 font-medium">Ticker</label>
            <Input
              id="new-ticker"
              {...register('ticker')}
              placeholder="$TICKER"
              className="bg-[#111111] border-zinc-700 text-white"
            />
            <p className="text-xs text-zinc-400">A label only. No token is created.</p>
            {errors.ticker && <p className="text-red-400 text-sm">{errors.ticker.message}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor="new-behavior" className="text-zinc-200 font-medium">Behavior</label>
            <Textarea
              id="new-behavior"
              {...register('behavior')}
              placeholder="How should it talk, and what should it know about?"
              className="bg-[#111111] border-zinc-700 text-white h-24 resize-none"
            />
            {errors.behavior && <p className="text-red-400 text-sm">{errors.behavior.message}</p>}
          </div>

          <fieldset>
            <legend className="mb-2 text-zinc-200 font-medium">Focus areas</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SUPPORTED_CAPABILITIES.map(({ id, name, icon: Icon }) => (
                <Button
                  key={id}
                  type="button"
                  variant="outline"
                  aria-pressed={capabilities.includes(id)}
                  onClick={() => toggleCapability(id)}
                  className={cn(
                    'justify-start',
                    capabilities.includes(id)
                      ? 'bg-[#FFD700]/10 border-[#FFD700] text-[#FFD700] hover:bg-[#FFD700]/20 hover:text-[#FFD700]'
                      : 'bg-[#111111] border-zinc-700 text-white hover:bg-[#1a1a1a] hover:text-white'
                  )}
                >
                  <Icon className="mr-2 h-4 w-4" />
                  {name}
                </Button>
              ))}
            </div>
            {errors.capabilities && (
              <p className="mt-2 text-red-400 text-sm">{errors.capabilities.message}</p>
            )}
          </fieldset>

          <Button type="submit" className="w-full bg-[#FFD700] hover:bg-[#FFC700] text-black font-bold">
            <Plus className="mr-2 h-4 w-4" />
            Create Agent
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
