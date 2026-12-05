'use client'

const STYLES = {
  healthy: { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500', label: 'Healthy' },
  expiring: { bg: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500', label: 'Expiring Soon' },
  critical: { bg: 'bg-rose-50 text-[#D91E3F] border-rose-200', dot: 'bg-[#D91E3F]', label: 'Critical Risk' },
  stale: { bg: 'bg-slate-100 text-slate-700 border-slate-300 border-dashed', dot: 'bg-slate-400', label: 'Stale (>12h)' },
  quarantined: { bg: 'bg-purple-50 text-purple-800 border-purple-200', dot: 'bg-purple-500', label: 'Quarantined' },
  simulated: { bg: 'bg-rose-50/80 text-[#3B0A16] border-[#D91E3F]/25', dot: 'bg-[#D91E3F]', label: 'Simulated' },
  approved: { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500', label: 'Approved' },
  in_transit: { bg: 'bg-sky-50 text-sky-800 border-sky-200', dot: 'bg-sky-500', label: 'In Transit' },
  closed: { bg: 'bg-emerald-50 text-emerald-900 border-emerald-300', dot: 'bg-emerald-600', label: 'Closed' },
}

export default function StatusPill({ status = 'healthy', label, className = '' }) {
  const key = String(status).toLowerCase()
  const s = STYLES[key] || STYLES.healthy
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${s.bg} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {label || s.label}
    </span>
  )
}
