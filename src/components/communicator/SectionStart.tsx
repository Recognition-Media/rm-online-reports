// Section number shown at the top of each section, as a lime tag. Paired with
// the gradient stripe that `.comm-section` draws across the top of the section
// (globals.css), so a new section is easy to spot.

export function SectionStart({ n, label, dark = false }: { n: string; label?: string; dark?: boolean }) {
  return (
    <p className="comm-display mb-5 flex items-center gap-3 text-[13px] uppercase tracking-[0.2em]">
      <span className={`rounded-full px-3 py-1 ${dark ? 'bg-black text-[#E2FF23]' : 'bg-[#E2FF23] text-black'}`}>{n}</span>
      {label && <span className={dark ? 'text-black' : 'text-white/70'}>{label}</span>}
    </p>
  )
}
