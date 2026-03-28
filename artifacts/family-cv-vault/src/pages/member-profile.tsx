import React, { useState } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Edit, FileText, User } from "lucide-react";
import { useGetCv, getGetCvQueryKey } from "@workspace/api-client-react";
import { getInitials, cn } from "@/lib/utils";
import { DocumentList } from "@/components/cv/DocumentList";
import { CVRenderer } from "@/components/cv/CVRenderer";
import { Modal } from "@/components/ui/modal";
import { CreateMemberForm } from "@/components/forms/CreateMemberForm";

export default function MemberProfile() {
  const [match, params] = useRoute("/member/:id");
  const memberId = parseInt(params?.id || "0", 10);
  
  const { data, isLoading, error } = useGetCv(memberId, {
    query: { enabled: !!memberId, queryKey: getGetCvQueryKey(memberId) }
  });

  const [activeTab, setActiveTab] = useState<'documents' | 'cv'>('documents');
  const [isEditOpen, setIsEditOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex justify-center py-20">
        <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="pt-24 px-4 max-w-7xl mx-auto text-center py-20">
        <h2 className="text-2xl font-bold text-destructive">Profile Not Found</h2>
        <p className="mt-2 text-muted-foreground mb-6">This family member might have been deleted or doesn't exist.</p>
        <Link href="/" className="text-primary font-medium hover:underline flex items-center justify-center gap-2">
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </div>
    );
  }

  const { member, documents, entries } = data;

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 no-print">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft size={16} /> Back to Family Vault
        </Link>
        
        <div className="bg-card rounded-3xl p-6 sm:p-8 shadow-lg shadow-black/5 border border-border flex flex-col sm:flex-row items-start sm:items-center gap-6 relative overflow-hidden">
          {/* Decorative background element */}
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
          
          <div className="relative z-10 shrink-0">
            {member.photoUrl ? (
              <img src={member.photoUrl} alt={member.name} className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shadow-md border-2 border-background" />
            ) : (
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-primary/20 to-orange-400/20 flex items-center justify-center text-primary font-display font-bold text-3xl shadow-inner border-2 border-background">
                {getInitials(member.name)}
              </div>
            )}
          </div>
          
          <div className="relative z-10 flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-display font-bold text-foreground">{member.name}</h1>
                <div className="flex items-center gap-3 mt-2 text-muted-foreground text-sm font-medium">
                  {member.relationship && (
                    <span className="px-2.5 py-1 bg-secondary text-secondary-foreground rounded-lg">
                      {member.relationship}
                    </span>
                  )}
                  {member.email && <span>{member.email}</span>}
                  {member.phone && <span>{member.phone}</span>}
                </div>
              </div>
              
              <button
                onClick={() => setIsEditOpen(true)}
                className="shrink-0 p-2.5 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-xl transition-colors self-start"
                title="Edit Profile"
              >
                <Edit size={18} />
              </button>
            </div>
            {member.bio && (
              <p className="mt-4 text-muted-foreground max-w-2xl leading-relaxed text-sm sm:text-base">
                {member.bio}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-8 no-print">
        <div className="inline-flex bg-card p-1.5 rounded-2xl border border-border shadow-sm">
          <button
            onClick={() => setActiveTab('documents')}
            className={cn(
              "flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium text-sm transition-all duration-300",
              activeTab === 'documents' 
                ? "bg-primary text-primary-foreground shadow-md" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            <FileText size={18} /> Documents ({documents.length})
          </button>
          <button
            onClick={() => setActiveTab('cv')}
            className={cn(
              "flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium text-sm transition-all duration-300",
              activeTab === 'cv' 
                ? "bg-primary text-primary-foreground shadow-md" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            <User size={18} /> CV Preview ({entries.length} entries)
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className={cn("transition-all duration-500", activeTab === 'cv' ? "print-only block" : "no-print block")}>
        {activeTab === 'documents' ? (
          <DocumentList memberId={member.id} documents={documents} />
        ) : (
          <CVRenderer data={data} />
        )}
      </div>

      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Profile">
        <CreateMemberForm initialData={member} onSuccess={() => setIsEditOpen(false)} />
      </Modal>
    </div>
  );
}
