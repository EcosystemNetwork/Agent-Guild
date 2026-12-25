// src/app/dashboard/header.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Wallet, 
  WalletDropdown, 
  WalletDropdownDisconnect,
  ConnectWallet,
  WalletDropdownBasename
} from '@coinbase/onchainkit/wallet';
import { 
  Avatar, 
  Name, 
  Address, 
  Identity,
  EthBalance 
} from '@coinbase/onchainkit/identity';
import { cn } from "@/lib/utils";

const NAVIGATION = [
  { title: "Agents", href: "/dashboard" },
  { title: "Control", href: "/dashboard/agent-control" },
  { title: "Mint", href: "/dashboard/mint" },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-800/40 bg-black/95 backdrop-blur-sm">
      <div className="container flex min-h-16 max-w-screen-2xl flex-wrap items-center justify-between gap-x-6 px-4">
        <Link 
          href="/" 
          className={cn(
            "flex items-center gap-2",
            "text-xl font-bold text-[#FFD700]",
            "hover:opacity-80 transition-opacity"
          )}
        >
          <span className="brand-text">Runereum</span>
        </Link>

        <nav aria-label="Main" className="order-last flex w-full gap-6 pb-3 sm:order-none sm:w-auto sm:flex-1 sm:pb-0">
          {NAVIGATION.map(({ title, href }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={cn(
                "text-sm transition-colors hover:text-white",
                pathname === href ? "text-white" : "text-zinc-400"
              )}
            >
              {title}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-400 md:inline">
            Base Sepolia testnet
          </span>
          <Wallet className="mt-2 mb-2">
            <ConnectWallet className={cn(
              "items-center gap-3 px-4",
              "bg-white/5 hover:bg-white/10 text-white",
              "[&_span]:text-white",
              "rounded-lg border border-zinc-800",
              "transition-all duration-200"
            )}>
              <Avatar className="h-6 w-6" />
              <div className="flex flex-col">
                <Name className="font-semibold text-white" />
                <EthBalance className="text-sm text-zinc-400" />
              </div>
            </ConnectWallet>
            
            <WalletDropdown className={cn(
              "mt-2 min-w-[min(400px,90vw)]",
              "rounded-lg border border-zinc-800",
              "bg-black/95 backdrop-blur-sm",
              "shadow-xl shadow-black/20"
            )}>
              <Identity 
                className="px-4 pt-3 pb-2 hover:bg-white/5" 
                hasCopyAddressOnClick
              >
                <div className="flex items-center gap-3 pb-2">
                  <Avatar className="h-10 w-10" />
                  <div className="flex-1 overflow-hidden">
                    <Name className="font-semibold text-white" />
                    <Address className="text-sm text-zinc-400" />
                  </div>
                </div>
                <div className="pt-2 border-t border-zinc-800">
                  <EthBalance className="text-sm text-zinc-400" />
                </div>
              </Identity>
              
              <WalletDropdownBasename className="px-4 py-2 hover:bg-white/5 text-zinc-400" />
              
              <WalletDropdownDisconnect 
                className={cn(
                  "flex items-center px-4 py-2",
                  "text-red-500 hover:text-red-400",
                  "hover:bg-red-500/10 transition-colors"
                )}
              />
            </WalletDropdown>
          </Wallet>
        </div>
      </div>
    </header>
  );
}