// components/navbar/logo.jsx
"use client";
import Link from "next/link";
import { Bot } from "lucide-react";

export function Logo() {
  return (
    <Link 
      href="/chat" 
      prefetch
      className="flex items-center gap-2 group transition-all duration-300 hover:scale-105"
    >
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/60 via-primary/40 to-primary/20 opacity-70 blur-xl group-hover:blur-2xl transition-all duration-300" />
        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-[0_10px_30px_rgba(91,75,255,0.35)]">
          <Bot className="h-5 w-5" strokeWidth={1.6} />
        </div>
      </div>
      <span className="text-xl font-semibold tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
        AI Buddy
      </span>
    </Link>
  );
}