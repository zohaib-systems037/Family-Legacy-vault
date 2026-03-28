import React, { useState } from "react";
import { format } from "date-fns";
import { Plus, Edit3, Trash2, Printer } from "lucide-react";
import type { CvData, CvEntry } from "@workspace/api-client-react";
import { useRemoveCvEntry } from "@/hooks/use-family-api";
import { Modal } from "@/components/ui/modal";
import { CvEntryForm } from "@/components/forms/CvEntryForm";

interface Props {
  data: CvData;
}

export function CVRenderer({ data }: Props) {
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<CvEntry | undefined>();
  const deleteMutation = useRemoveCvEntry();

  const { member, entries } = data;

  const grouped = entries.reduce((acc, entry) => {
    acc[entry.entryType] = acc[entry.entryType] || [];
    acc[entry.entryType].push(entry);
    return acc;
  }, {} as Record<string, CvEntry[]>);

  // Sort descending by date
  Object.keys(grouped).forEach((key) => {
    grouped[key].sort((a, b) => {
      const dateA = a.startDate ? new Date(a.startDate).getTime() : 0;
      const dateB = b.startDate ? new Date(b.startDate).getTime() : 0;
      return dateB - dateA;
    });
  });

  const handleDelete = (entryId: number) => {
    if (confirm("Remove this entry from the CV?")) {
      deleteMutation.mutate({ memberId: member.id, entryId });
    }
  };

  const openEdit = (entry: CvEntry) => {
    setEditingEntry(entry);
    setIsEntryModalOpen(true);
  };

  const openAdd = () => {
    setEditingEntry(undefined);
    setIsEntryModalOpen(true);
  };

  const formatPeriod = (start?: string | null, end?: string | null, isCurrent?: number | null) => {
    if (!start) return "";
    const startDate = format(new Date(start), "MMM yyyy");
    if (isCurrent) return `${startDate} - Present`;
    if (!end) return startDate;
    return `${startDate} - ${format(new Date(end), "MMM yyyy")}`;
  };

  const renderSection = (title: string, type: string) => {
    const sectionEntries = grouped[type];
    if (!sectionEntries || sectionEntries.length === 0) return null;

    return (
      <div className="mb-8 group/section relative">
        <h3 className="text-xl font-bold uppercase tracking-wider text-stone-900 border-b-2 border-stone-800 pb-2 mb-4 font-serif">
          {title}
        </h3>
        <div className="space-y-5">
          {sectionEntries.map((entry) => (
            <div key={entry.id} className="relative group/entry">
              <div className="flex justify-between items-baseline mb-1">
                <h4 className="font-bold text-stone-900 text-[1.05rem] font-sans">{entry.title}</h4>
                <span className="text-stone-600 font-sans text-sm font-medium whitespace-nowrap ml-4">
                  {formatPeriod(entry.startDate, entry.endDate, entry.isCurrent)}
                </span>
              </div>
              <div className="flex justify-between items-baseline mb-2">
                <span className="text-stone-700 italic font-serif">
                  {entry.organization} {entry.location && `— ${entry.location}`}
                </span>
              </div>
              {entry.description && (
                <p className="text-stone-700 leading-relaxed font-sans text-sm whitespace-pre-line">
                  {entry.description}
                </p>
              )}
              
              {/* Floating Action Menu - Print Hidden */}
              <div className="absolute -left-12 top-0 flex-col gap-1 opacity-0 group-hover/entry:opacity-100 transition-opacity no-print hidden md:flex">
                <button onClick={() => openEdit(entry)} className="p-1.5 text-stone-400 hover:text-primary bg-stone-100 rounded-md"><Edit3 size={14}/></button>
                <button onClick={() => handleDelete(entry.id)} className="p-1.5 text-stone-400 hover:text-destructive bg-stone-100 rounded-md"><Trash2 size={14}/></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="animate-in fade-in duration-500 relative">
      <div className="flex justify-end gap-3 mb-6 no-print">
        <button
          onClick={openAdd}
          className="px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-xl font-medium transition-colors flex items-center gap-2"
        >
          <Plus size={18} /> Add CV Section
        </button>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md rounded-xl font-medium transition-colors flex items-center gap-2"
        >
          <Printer size={18} /> Print CV
        </button>
      </div>

      {/* The Printable Document Area */}
      <div className="cv-print-container bg-white text-stone-900 p-8 md:p-14 shadow-2xl shadow-stone-200/50 rounded-xl mx-auto max-w-4xl border border-stone-200 min-h-[1056px]">
        
        {/* CV Header */}
        <div className="text-center mb-10 pb-6 border-b border-stone-300">
          <h1 className="text-4xl font-bold font-serif text-stone-900 tracking-tight mb-3">
            {member.name}
          </h1>
          <div className="flex flex-wrap justify-center items-center gap-4 text-stone-600 font-sans text-sm">
            {member.email && <span>{member.email}</span>}
            {member.email && member.phone && <span>•</span>}
            {member.phone && <span>{member.phone}</span>}
            {(member.email || member.phone) && member.address && <span>•</span>}
            {member.address && <span>{member.address}</span>}
          </div>
          {member.bio && (
            <p className="mt-6 text-stone-700 max-w-2xl mx-auto font-serif leading-relaxed">
              {member.bio}
            </p>
          )}
        </div>

        {/* Sections */}
        {renderSection("Personal Summary", "personal_info")}
        {renderSection("Work Experience", "work_experience")}
        {renderSection("Education", "education")}
        {renderSection("Certifications", "certification")}
        {renderSection("Skills", "skill")}

        {entries.length === 0 && (
          <div className="text-center py-20 text-stone-400 no-print font-sans">
            <p className="text-lg">This CV is currently empty.</p>
            <p className="text-sm mt-2">Add entries manually or upload documents to build it.</p>
          </div>
        )}
      </div>

      <Modal 
        isOpen={isEntryModalOpen} 
        onClose={() => setIsEntryModalOpen(false)} 
        title={editingEntry ? "Edit CV Entry" : "Add CV Entry"}
      >
        <CvEntryForm 
          memberId={member.id} 
          initialData={editingEntry} 
          onSuccess={() => setIsEntryModalOpen(false)} 
        />
      </Modal>
    </div>
  );
}
