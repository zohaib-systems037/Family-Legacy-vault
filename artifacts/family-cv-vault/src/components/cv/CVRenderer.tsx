import React, { useState } from "react";
import { Plus, Edit3, Trash2, Printer } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { CvEntryForm } from "@/components/forms/CvEntryForm";
import { useRemoveCvEntry } from "@/hooks/use-family-api";
import type { CvData, CvEntry } from "@workspace/api-client-react";

const ORANGE = "#E87722";

interface Props {
  data: CvData;
}

function formatPeriod(start?: string | null, end?: string | null, isCurrent?: number | null): string {
  if (!start) return "";
  const fmt = (d: string) => {
    const [year, month] = d.split("-");
    if (!month) return year;
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return `${months[parseInt(month, 10) - 1]}/${year}`;
  };
  const s = fmt(start);
  if (isCurrent) return `${s} to Present`;
  if (!end) return s;
  return `${s} to ${fmt(end)}`;
}

function SectionHeader({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
      <span style={{
        width: "13px", height: "13px", borderRadius: "50%",
        backgroundColor: ORANGE, flexShrink: 0, display: "inline-block",
      }} />
      <h2 style={{
        fontSize: "16pt", fontWeight: "bold", color: "#1a1a1a",
        fontFamily: "Arial, Helvetica, sans-serif", margin: 0,
        letterSpacing: "0.01em",
      }}>
        {label}
      </h2>
    </div>
  );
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

  const nameParts = member.name.trim().split(" ");
  const firstName = nameParts.slice(0, -1).join(" ") || nameParts[0];
  const lastName  = nameParts.length > 1 ? nameParts[nameParts.length - 1] : "";

  const skillEntries   = grouped["skill"] ?? [];
  const workEntries    = grouped["work_experience"] ?? [];
  const eduEntries     = grouped["education"] ?? [];
  const certEntries    = grouped["certification"] ?? [];

  const summaryText = member.bio ?? "";

  const sectionStyle: React.CSSProperties = {
    marginBottom: "20px",
    fontFamily: "Arial, Helvetica, sans-serif",
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="no-print" style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginBottom: "20px" }}>
        <button
          onClick={openAdd}
          style={{
            display: "inline-flex", alignItems: "center", gap: "6px",
            padding: "8px 16px", borderRadius: "8px", fontSize: "14px",
            fontWeight: 500, background: "#f1f5f9", color: "#334155",
            border: "none", cursor: "pointer",
          }}
        >
          <Plus size={15} /> Add Entry
        </button>
        <button
          onClick={() => window.print()}
          style={{
            display: "inline-flex", alignItems: "center", gap: "6px",
            padding: "8px 16px", borderRadius: "8px", fontSize: "14px",
            fontWeight: 500, background: "#1e293b", color: "#fff",
            border: "none", cursor: "pointer",
          }}
        >
          <Printer size={15} /> Print / Save PDF
        </button>
      </div>

      {/* CV Document */}
      <div
        id="cv-document"
        style={{
          width: "210mm",
          minHeight: "297mm",
          backgroundColor: "#ffffff",
          margin: "0 auto",
          padding: "16mm 18mm 20mm",
          boxSizing: "border-box",
          boxShadow: "0 4px 24px rgba(0,0,0,0.10)",
          border: "1px solid #e2e8f0",
          fontFamily: "Arial, Helvetica, sans-serif",
          fontSize: "10.5pt",
          color: "#1a1a1a",
          lineHeight: "1.5",
        }}
      >
        {/* ── HEADER ── */}
        <header style={{ display: "flex", alignItems: "flex-start", gap: "20px", marginBottom: "22px" }}>
          {/* Photo */}
          <div style={{ flexShrink: 0 }}>
            {member.photoUrl ? (
              <img
                src={member.photoUrl}
                alt={member.name}
                style={{
                  width: "90px", height: "90px", borderRadius: "50%",
                  objectFit: "cover", display: "block",
                  border: `3px solid ${ORANGE}`,
                }}
              />
            ) : (
              <div style={{
                width: "90px", height: "90px", borderRadius: "50%",
                backgroundColor: "#f1f5f9", display: "flex",
                alignItems: "center", justifyContent: "center",
                fontSize: "28pt", fontWeight: "bold", color: "#94a3b8",
                border: `3px solid ${ORANGE}`,
              }}>
                {member.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {/* Name + contact */}
          <div style={{ flex: 1 }}>
            <h1 style={{
              margin: "0 0 6px",
              fontSize: "28pt",
              fontWeight: "bold",
              letterSpacing: "0.03em",
              lineHeight: 1.1,
              fontFamily: "Arial, Helvetica, sans-serif",
            }}>
              <span style={{ color: "#1a1a1a", textTransform: "uppercase" }}>{firstName} </span>
              <span style={{ color: ORANGE, textTransform: "uppercase" }}>{lastName}</span>
            </h1>
            <div style={{ fontSize: "10pt", color: "#333", lineHeight: "1.7" }}>
              {member.phone   && <div>{member.phone}</div>}
              {member.email   && <div>{member.email}</div>}
              {member.address && <div>{member.address}</div>}
            </div>
          </div>
        </header>

        {/* ── SUMMARY ── */}
        {summaryText && (
          <section style={sectionStyle}>
            <SectionHeader label="Summary" />
            <p style={{ margin: 0, fontSize: "10.5pt", color: "#333", lineHeight: "1.6" }}>
              {summaryText}
            </p>
          </section>
        )}

        {/* ── SKILL HIGHLIGHTS ── */}
        {skillEntries.length > 0 && (
          <section style={sectionStyle}>
            <SectionHeader label="Skill Highlights" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2px 40px" }}>
              {skillEntries.map((entry) => (
                <div key={entry.id} style={{ display: "flex", alignItems: "flex-start", gap: "6px", position: "relative" }}>
                  <span style={{ color: "#1a1a1a", marginTop: "1px" }}>•</span>
                  <span style={{ fontSize: "10.5pt", color: "#333" }}>{entry.title}</span>
                  <div className="no-print" style={{ display: "flex", gap: "2px", position: "absolute", right: 0, top: 0, opacity: 0 }}
                       onMouseEnter={e => (e.currentTarget.style.opacity = "1")}
                       onMouseLeave={e => (e.currentTarget.style.opacity = "0")}>
                    <button onClick={() => openEdit(entry)} style={iconBtnStyle} title="Edit">
                      <Edit3 size={11} />
                    </button>
                    <button onClick={() => handleDelete(entry.id)} style={{ ...iconBtnStyle, color: "#ef4444" }} title="Delete">
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── EXPERIENCE ── */}
        {workEntries.length > 0 && (
          <section style={sectionStyle}>
            <SectionHeader label="Experience" />
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {workEntries.map((entry) => (
                <div key={entry.id} style={{ position: "relative" }}>
                  <EntryEditButtons entry={entry} onEdit={openEdit} onDelete={handleDelete} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "8px" }}>
                    <p style={{ margin: 0, fontWeight: "bold", fontSize: "10.5pt", color: "#1a1a1a" }}>
                      {entry.title}
                    </p>
                    <span style={{ fontSize: "9.5pt", color: "#444", whiteSpace: "nowrap", flexShrink: 0 }}>
                      {formatPeriod(entry.startDate, entry.endDate, entry.isCurrent)}
                    </span>
                  </div>
                  {(entry.organization || entry.location) && (
                    <p style={{ margin: "1px 0 4px", fontSize: "10pt", color: "#555" }}>
                      {[entry.organization, entry.location].filter(Boolean).join(", ")}
                    </p>
                  )}
                  {entry.description && (
                    <ul style={{ margin: "4px 0 0 16px", padding: 0, fontSize: "10.5pt", color: "#333", lineHeight: "1.6" }}>
                      {entry.description.split("\n").filter(Boolean).map((line, i) => (
                        <li key={i} style={{ marginBottom: "2px" }}>{line.replace(/^[-•]\s*/, "")}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── EDUCATION ── */}
        {eduEntries.length > 0 && (
          <section style={sectionStyle}>
            <SectionHeader label="Education" />
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {eduEntries.map((entry) => (
                <div key={entry.id} style={{ position: "relative" }}>
                  <EntryEditButtons entry={entry} onEdit={openEdit} onDelete={handleDelete} />
                  <p style={{ margin: 0, fontSize: "10.5pt", color: "#1a1a1a" }}>
                    {entry.title && (
                      <span>{entry.title.split(":")[0]}{entry.title.includes(":") && ": "}
                        <strong>{entry.title.includes(":") ? entry.title.split(":").slice(1).join(":").trim() : ""}</strong>
                      </span>
                    )}
                    {!entry.title.includes(":") && <strong>{entry.title}</strong>}
                    {entry.startDate && (
                      <span style={{ color: "#555" }}>
                        {" - "}{entry.endDate ? entry.endDate.split("-")[0] : entry.startDate.split("-")[0]}
                      </span>
                    )}
                  </p>
                  {(entry.organization || entry.location) && (
                    <p style={{ margin: "1px 0 0", fontSize: "10pt", color: "#555" }}>
                      {[entry.organization, entry.location].filter(Boolean).join(", ")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── CERTIFICATIONS ── */}
        {certEntries.length > 0 && (
          <section style={sectionStyle}>
            <SectionHeader label="Certifications" />
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {certEntries.map((entry) => (
                <div key={entry.id} style={{ position: "relative" }}>
                  <EntryEditButtons entry={entry} onEdit={openEdit} onDelete={handleDelete} />
                  <p style={{ margin: 0, fontSize: "10.5pt", color: "#333" }}>
                    {entry.organization && (
                      <span>{entry.organization}: </span>
                    )}
                    <strong style={{ color: "#1a1a1a" }}>{entry.title}</strong>
                    {entry.description && (
                      <span style={{ color: "#555" }}>{". "}{entry.description}</span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Empty state */}
        {entries.length === 0 && !summaryText && (
          <div className="no-print" style={{ textAlign: "center", padding: "60px 0", color: "#94a3b8" }}>
            <p style={{ fontSize: "15px", margin: 0 }}>This CV is empty.</p>
            <p style={{ fontSize: "13px", marginTop: "6px" }}>Click "Add Entry" to build it, or upload documents.</p>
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

const iconBtnStyle: React.CSSProperties = {
  padding: "3px", background: "none", border: "none",
  cursor: "pointer", color: "#64748b", borderRadius: "4px",
};

function EntryEditButtons({
  entry, onEdit, onDelete,
}: {
  entry: CvEntry;
  onEdit: (e: CvEntry) => void;
  onDelete: (id: number) => void;
}) {
  const [visible, setVisible] = React.useState(false);
  return (
    <div
      className="no-print"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      style={{ position: "absolute", right: 0, top: 0, display: "flex", gap: "2px", opacity: visible ? 1 : 0, transition: "opacity 0.15s" }}
    >
      <button onClick={() => onEdit(entry)} style={iconBtnStyle} title="Edit"><Edit3 size={12} /></button>
      <button onClick={() => onDelete(entry.id)} style={{ ...iconBtnStyle, color: "#ef4444" }} title="Delete"><Trash2 size={12} /></button>
    </div>
  );
}
