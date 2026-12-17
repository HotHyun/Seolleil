export function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} aria-pressed={active} className={`h-9 shrink-0 rounded-full border px-3 text-xs font-semibold transition ${active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}>{children}</button>;
}
