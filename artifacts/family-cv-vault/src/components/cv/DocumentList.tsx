import React, { useState } from "react";
import { format } from "date-fns";
import { FileText, Briefcase, GraduationCap, Award, Wrench, Download, Trash2, Plus, FileQuestion } from "lucide-react";
import type { Document } from "@workspace/api-client-react";
import { useRemoveDocument } from "@/hooks/use-family-api";
import { Modal } from "@/components/ui/modal";
import { UploadDocumentForm } from "@/components/forms/UploadDocumentForm";

const ICONS: Record<string, React.ReactNode> = {
  education: <GraduationCap size={24} className="text-blue-500" />,
  work_experience: <Briefcase size={24} className="text-orange-500" />,
  certification: <Award size={24} className="text-yellow-500" />,
  skill: <Wrench size={24} className="text-emerald-500" />,
  personal: <FileText size={24} className="text-purple-500" />,
  other: <FileQuestion size={24} className="text-stone-500" />,
};

interface Props {
  memberId: number;
  documents: Document[];
}

export function DocumentList({ memberId, documents }: Props) {
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const deleteMutation = useRemoveDocument();

  const handleDelete = (docId: number) => {
    if (confirm("Are you sure you want to delete this document?")) {
      deleteMutation.mutate({ memberId, documentId: docId });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center bg-card p-6 rounded-2xl shadow-sm border border-border">
        <div>
          <h2 className="text-xl font-display font-bold text-foreground">Document Vault</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage and store important files securely.</p>
        </div>
        <button
          onClick={() => setIsUploadOpen(true)}
          className="px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-xl font-medium transition-colors flex items-center gap-2"
        >
          <Plus size={18} /> Upload Document
        </button>
      </div>

      {documents.length === 0 ? (
        <div className="bg-card rounded-2xl border border-dashed border-border/80 p-12 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4 text-muted-foreground">
            <FileText size={32} />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">No documents yet</h3>
          <p className="text-muted-foreground mb-6 max-w-sm">Upload diplomas, certificates, and work letters to build a robust CV automatically.</p>
          <button
            onClick={() => setIsUploadOpen(true)}
            className="px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5"
          >
            Upload First Document
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => (
            <div key={doc.id} className="bg-card rounded-2xl p-5 border border-border/60 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-muted rounded-xl">
                  {ICONS[doc.documentType] || ICONS.other}
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a
                    href={`/api/uploads/${doc.fileName}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                    title="Download"
                  >
                    <Download size={18} />
                  </a>
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <h4 className="font-semibold text-foreground line-clamp-1" title={doc.title || doc.originalName}>
                {doc.title || doc.originalName}
              </h4>
              <p className="text-xs font-mono text-muted-foreground mt-1 truncate">
                {doc.originalName} ({(doc.fileSize / 1024).toFixed(1)} KB)
              </p>
              {doc.description && (
                <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                  {doc.description}
                </p>
              )}
              <div className="mt-4 pt-4 border-t border-border/50 flex justify-between items-center text-xs text-muted-foreground">
                <span className="capitalize px-2 py-1 bg-secondary rounded-md">{doc.documentType.replace('_', ' ')}</span>
                <span>{format(new Date(doc.createdAt), "MMM d, yyyy")}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} title="Upload Document">
        <UploadDocumentForm memberId={memberId} onSuccess={() => setIsUploadOpen(false)} />
      </Modal>
    </div>
  );
}
