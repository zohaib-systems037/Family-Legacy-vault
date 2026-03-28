import React from "react";
import { Link } from "wouter";

export function Navbar() {
  return (
    <nav className="fixed top-0 w-full z-40 bg-background/80 backdrop-blur-xl border-b border-border/50 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl overflow-hidden bg-primary/10 flex items-center justify-center p-1.5 group-hover:scale-105 transition-transform">
            <img 
              src={`${import.meta.env.BASE_URL}images/logo.png`} 
              alt="Family Vault Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-display font-bold text-xl text-foreground tracking-tight">
            Family CV Vault
          </span>
        </Link>
      </div>
    </nav>
  );
}
