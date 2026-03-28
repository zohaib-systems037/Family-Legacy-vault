import React, { useState } from "react";
import { Link } from "wouter";
import { useListFamilyMembers } from "@workspace/api-client-react";
import { Plus, User, ArrowRight } from "lucide-react";
import { getInitials } from "@/lib/utils";
import { Modal } from "@/components/ui/modal";
import { CreateMemberForm } from "@/components/forms/CreateMemberForm";

export default function Home() {
  const { data: members, isLoading } = useListFamilyMembers();
  const [isAddOpen, setIsAddOpen] = useState(false);

  return (
    <div className="relative min-h-screen pb-20">
      {/* Hero Section */}
      <div className="relative pt-28 pb-20 lg:pt-36 lg:pb-28 overflow-hidden no-print">
        <div className="absolute inset-0 z-0">
          <img
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`}
            alt="Warm elegant background"
            className="w-full h-full object-cover opacity-[0.85]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/60 to-background" />
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold text-foreground tracking-tight drop-shadow-sm">
            Your Family's <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-500">Legacy Vault</span>
          </h1>
          <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-medium">
            A beautiful, private space to store documents, track achievements, and automatically generate professional CVs for everyone you love.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="flex justify-between items-end mb-8">
          <h2 className="text-2xl font-display font-bold text-foreground">Family Profiles</h2>
          <button
            onClick={() => setIsAddOpen(true)}
            className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all flex items-center gap-2"
          >
            <Plus size={20} /> Add Member
          </button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-64 bg-card/50 border border-border/50 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : members?.length === 0 ? (
          <div className="bg-card rounded-3xl border border-dashed border-border/80 p-16 text-center shadow-sm">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-5 text-primary">
              <User size={40} />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">No profiles yet</h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-8">
              Start by adding a family member. You can then upload their documents and generate a beautiful CV.
            </p>
            <button
              onClick={() => setIsAddOpen(true)}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold shadow-md hover:shadow-lg transition-all"
            >
              Create First Profile
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {members?.map(member => (
              <Link key={member.id} href={`/member/${member.id}`} className="block group">
                <div className="bg-card rounded-3xl p-6 h-full shadow-lg shadow-black/5 border border-border/60 hover:shadow-xl hover:border-primary/40 transition-all duration-300 group-hover:-translate-y-1 relative overflow-hidden flex flex-col">
                  {/* Subtle top gradient */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/40 to-orange-400/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <div className="flex items-start justify-between mb-5">
                    {member.photoUrl ? (
                      <img src={member.photoUrl} alt={member.name} className="w-16 h-16 rounded-2xl object-cover shadow-sm border border-border" />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center text-secondary-foreground font-display font-bold text-xl shadow-sm border border-border">
                        {getInitials(member.name)}
                      </div>
                    )}
                    <div className="w-8 h-8 rounded-full bg-primary/5 text-primary flex items-center justify-center opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                      <ArrowRight size={18} />
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold text-foreground mb-1 line-clamp-1 group-hover:text-primary transition-colors">{member.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                    {member.relationship && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground text-xs font-medium">
                        {member.relationship}
                      </span>
                    )}
                    <span className="truncate">{member.email || "No email added"}</span>
                  </div>
                  
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-auto">
                    {member.bio || "No summary provided. Click to add details and documents."}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add Family Member" description="Create a new profile in the vault.">
        <CreateMemberForm onSuccess={() => setIsAddOpen(false)} />
      </Modal>
    </div>
  );
}
