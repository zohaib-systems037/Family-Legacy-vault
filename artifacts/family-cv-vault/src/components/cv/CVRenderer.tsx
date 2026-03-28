import React, { useState } from "react";
import { Plus, Edit3, Trash2, Printer } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { CvEntryForm } from "@/components/forms/CvEntryForm";
import { useRemoveCvEntry } from "@/hooks/use-family-api";

interface CvEntry {
  id: number;
  familyMemberId: number;
  entryType: string;
  title: string;
  organization?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  isCurrent?: number | null;
  description?: string | null;
  location?: string | null;
  sortOrder?: number | null;
}

interface FamilyMember {
  id: number;
  name: string;
  relationship?: string | null;
  photoUrl?: string | null;
  bio?: string | null;
  email?: string | null;
  phone?: string | null;
  dateOfBirth?: string | null;
  address?: string | null;
}

interface CvData {
  member: FamilyMember;
  entries: CvEntry[];
  documents: unknown[];
}

interface Props {
  data: CvData;
}

function formatPeriod(start?: string | null, end?: string | null, isCurrent?: number | null): string {
  if (!start) return "";
  const fmt = (d: string) => {
    const [year, month] = d.split("-");
    if (!month) return year;
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return `${months[parseInt(month, 10) - 1]} ${year}`;
  };
  const s = fmt(start);
  if (isCurrent) return `${s} – Present`;
  if (!end) return s;
  return `${s} – ${fmt(end)}`;
}

export function CVRenderer({ data }: Props) {
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<CvEntry | undefined>();
  const deleteMutation = useRemoveCvEntry();
  const { member, entries } = data;

  const grouped: Record<string, CvEntry[]> = {};
  for (const entry of entries) {
    if (!grouped[entry.entryType]) grouped[entry.entryType] = [];
    grouped[entry.entryType].push(entry);
  }
  for (const key of Object.keys(grouped)) {
    grouped[key].sort((a, b) => {
      const da = a.startDate ? new Date(a.startDate).getTime() : 0;
      const db = b.startDate ? new Date(b.startDate).getTime() : 0;
      return db - da;
    });
  }

  const handleDelete = (entryId: number) => {
    if (confirm("Remove this entry from the CV?")) {
      deleteMutation.mutate({ memberId: member.id, entryId });
    }
  };

  const openEdit = (entry: CvEntry) => { setEditingEntry(entry); setIsEntryModalOpen(true); };
  const openAdd  = () => { setEditingEntry(undefined); setIsEntryModalOpen(true); };

  const Section = ({ label, type }: { label: string; type: string }) => {
    const items = grouped[type];
    if (!items || items.length === 0) return null;
    return (
      <section className="cv-section mb-7 print:mb-6">
        {/* Section heading with left rule */}
        <div className="flex items-center gap-3 mb-4 print:mb-3">
          <span className="block w-1 h-5 bg-slate-800 rounded-full print:bg-black flex-shrink-0" />
          <h2 className="text-[10.5pt] font-bold uppercase tracking-[0.14em] text-slate-800 print:text-black">
            {label}
          </h2>
          <div className="flex-1 h-px bg-slate-200 print:bg-gray-300" />
        </div>

        <div className="space-y-5 print:space-y-4">
          {items.map((entry) => (
            <div key={entry.id} className="relative group/entry pl-0">
              {/* Title row */}
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-[11pt] font-semibold text-slate-900 print:text-black leading-snug">
                    {entry.title}
                  </p>
                  {(entry.organization || entry.location) && (
                    <p className="text-[10pt] text-slate-600 print:text-gray-600 mt-0.5">
                      {[entry.organization, entry.location].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
                <p className="text-[9.5pt] text-slate-500 print:text-gray-500 whitespace-nowrap font-medium flex-shrink-0 mt-0.5">
                  {formatPeriod(entry.startDate, entry.endDate, entry.isCurrent)}
                </p>
              </div>

              {/* Description */}
              {entry.description && (
                <p className="mt-1.5 text-[10pt] text-slate-700 print:text-gray-700 leading-relaxed whitespace-pre-line">
                  {entry.description}
                </p>
              )}

              {/* Edit / Delete – hidden on print */}
              <div className="no-print absolute -right-2 top-0 flex gap-1 opacity-0 group-hover/entry:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(entry)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  title="Edit entry"
                >
                  <Edit3 size={13} />
                </button>
                <button
                  onClick={() => handleDelete(entry.id)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50"
                  title="Delete entry"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div>
      {/* Toolbar – hidden on print */}
      <div className="no-print flex justify-end gap-2 mb-5">
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
        >
          <Plus size={15} /> Add Entry
        </button>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-slate-800 text-white hover:bg-slate-700 transition-colors"
        >
          <Printer size={15} /> Print / Save PDF
        </button>
      </div>

      {/* ── CV DOCUMENT ── */}
      <div
        id="cv-document"
        className="cv-document bg-white text-slate-900 mx-auto shadow-lg border border-slate-200 print:shadow-none print:border-none"
        style={{
          width: "210mm",
          minHeight: "297mm",
          padding: "18mm 20mm 20mm",
          fontFamily: "'Georgia', 'Times New Roman', serif",
          fontSize: "10.5pt",
          lineHeight: "1.55",
          boxSizing: "border-box",
        }}
      >
        {/* ── HEADER ── */}
        <header className="mb-8 print:mb-6">
          <h1
            className="text-[22pt] font-bold tracking-tight text-slate-900 print:text-black mb-2 leading-none"
            style={{ fontFamily: "'Georgia', serif", letterSpacing: "-0.01em" }}
          >
            {member.name}
          </h1>
          {member.relationship && (
            <p className="text-[11pt] text-slate-500 print:text-gray-500 mb-3 uppercase tracking-widest font-medium"
               style={{ fontFamily: "'Arial', sans-serif", fontSize: "9pt" }}>
              {member.relationship}
            </p>
          )}

          {/* Contact bar */}
          <div
            className="flex flex-wrap gap-x-5 gap-y-1 text-[9.5pt] text-slate-600 print:text-gray-600 border-t border-b border-slate-200 print:border-gray-300 py-2.5 mt-2"
            style={{ fontFamily: "'Arial', 'Helvetica', sans-serif" }}
          >
            {member.email   && <span>{member.email}</span>}
            {member.phone   && <span>{member.phone}</span>}
            {member.address && <span>{member.address}</span>}
            {member.dateOfBirth && <span>DOB: {member.dateOfBirth}</span>}
          </div>
        </header>

        {/* ── PROFILE / SUMMARY ── */}
        {member.bio && (
          <section className="cv-section mb-7 print:mb-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="block w-1 h-5 bg-slate-800 rounded-full print:bg-black flex-shrink-0" />
              <h2 className="text-[10.5pt] font-bold uppercase tracking-[0.14em] text-slate-800 print:text-black"
                  style={{ fontFamily: "'Arial', sans-serif" }}>
                Professional Summary
              </h2>
              <div className="flex-1 h-px bg-slate-200 print:bg-gray-300" />
            </div>
            <p className="text-[10.5pt] text-slate-700 print:text-gray-700 leading-relaxed pl-0">
              {member.bio}
            </p>
          </section>
        )}

        {/* ── DYNAMIC SECTIONS ── */}
        <div style={{ fontFamily: "'Arial', 'Helvetica', sans-serif" }}>
          <Section label="Work Experience"   type="work_experience" />
          <Section label="Education"          type="education" />
          <Section label="Certifications"     type="certification" />
          <Section label="Skills"             type="skill" />
          <Section label="Personal Statement" type="personal_info" />
        </div>

        {/* Empty state */}
        {entries.length === 0 && (
          <div className="no-print text-center py-20 text-slate-400">
            <p className="text-base">This CV is empty.</p>
            <p className="text-sm mt-1">Click "Add Entry" to build it, or upload documents.</p>
          </div>
        )}
      </div>

      {/* Modal */}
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
