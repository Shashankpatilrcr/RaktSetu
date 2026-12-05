'use client'
import { Check, Droplet } from 'lucide-react'

const STEPS = [
  { key: 'sent', label: 'Sent' },
  { key: 'approved', label: 'Approved' },
  { key: 'assigned', label: 'Agent Assigned' },
  { key: 'accepted', label: 'Agent Accepted' },
  { key: 'picked_up', label: 'Picked Up' },
  { key: 'in_transit', label: 'In Transit' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'closed', label: 'Closed' },
]

function normalizeIdx(status = 'sent') {
  const s = String(status).toLowerCase()
  const idx = STEPS.findIndex((x) => x.key === s)
  if (idx >= 0) return idx
  if (s === 'partial') return 1
  if (s === 'pending') return 0
  return 0
}

export default function StepTracker({ status = 'sent' }) {
  const activeIdx = normalizeIdx(status)
  const pct = (activeIdx / (STEPS.length - 1)) * 100

  return (
    <div className="w-full py-3" aria-label="Request progress tracker">
      <div className="relative flex items-center justify-between">
        {/* Background vein track */}
        <div className="absolute left-3 right-3 top-4 h-1.5 bg-[#D91E3F]/15 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#D91E3F] to-rose-400 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>

        {STEPS.map((st, i) => {
          const done = i < activeIdx
          const current = i === activeIdx
          return (
            <div key={st.key} className="relative z-10 flex flex-col items-center text-center w-14 sm:w-20">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  done
                    ? 'bg-[#D91E3F] border-[#D91E3F] text-white shadow-sm'
                    : current
                    ? 'bg-white border-[#D91E3F] text-[#D91E3F] shadow-md shadow-[#D91E3F]/25 scale-110'
                    : 'bg-[#FFF8F7] border-[#D91E3F]/20 text-[#3B0A16]/40'
                }`}
              >
                {done ? <Check size={14} strokeWidth={3} /> : <Droplet size={13} className={current ? 'fill-[#D91E3F]' : ''} />}
              </div>
              <span className={`mt-1.5 text-[10px] sm:text-[11px] leading-tight font-semibold ${i <= activeIdx ? 'text-[#3B0A16]' : 'text-[#3B0A16]/45'}`}>
                {st.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
