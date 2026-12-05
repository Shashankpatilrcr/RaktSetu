'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, TrendingDown, ShieldCheck } from 'lucide-react'
import { NumberTicker } from './ui'

export default function ImpactCounter({ offWasted = 18, onWasted = 3, savedUnits = 15, reductionPct = 83, externalOn, onToggle }) {
  const [internalOn, setInternalOn] = useState(true)
  const isOn = externalOn !== undefined ? externalOn : internalOn
  const toggle = () => {
    const next = !isOn
    if (onToggle) onToggle(next)
    else setInternalOn(next)
  }

  const displayedWaste = isOn ? onWasted : offWasted
  const monthlySaved = isOn ? savedUnits * 4 : 0
  const annualSaved = isOn ? savedUnits * 52 : 0

  return (
    <div className="glass p-6 md:p-8 relative overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D91E3F]">
            <Sparkles size={14} /> Synthetic Before / After Simulation
          </span>
          <h3 className="font-serif-display text-2xl md:text-3xl font-bold text-[#3B0A16] mt-1">
            Wastage & Redistribution Impact
          </h3>
        </div>

        {/* Optimizer OFF / ON Pill Toggle */}
        <button
          type="button"
          onClick={toggle}
          aria-pressed={isOn}
          className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl border font-bold text-sm transition cursor-pointer ${
            isOn
              ? 'bg-[#D91E3F] text-white border-[#D91E3F] shadow-lg shadow-[#D91E3F]/25'
              : 'bg-white text-[#3B0A16] border-[#D91E3F]/25'
          }`}
        >
          <span>Optimizer: {isOn ? 'ON' : 'OFF'}</span>
          <span className={`w-10 h-5 rounded-full p-0.5 transition flex items-center ${isOn ? 'bg-white/25 justify-end' : 'bg-[#3B0A16]/15 justify-start'}`}>
            <span className="w-4 h-4 rounded-full bg-white shadow" />
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          layout
          className={`rounded-3xl p-5 border transition-colors ${
            isOn ? 'bg-emerald-50/80 border-emerald-200' : 'bg-rose-50/90 border-rose-200'
          }`}
        >
          <div className="text-xs font-semibold text-[#3B0A16]/65 flex items-center gap-1.5">
            <TrendingDown size={14} className={isOn ? 'text-emerald-600' : 'text-[#D91E3F]'} />
            7-Day Units Wasted
          </div>
          <div className={`text-4xl font-extrabold mt-2 num ${isOn ? 'text-emerald-700' : 'text-[#D91E3F]'}`}>
            <NumberTicker value={displayedWaste} />
          </div>
          <div className="text-xs text-[#3B0A16]/60 mt-1">
            {isOn ? `Down from ${offWasted} without RAKTSETU` : 'Baseline expiry without swaps'}
          </div>
        </motion.div>

        <div className="rounded-3xl p-5 bg-white/80 border border-[#D91E3F]/12">
          <div className="text-xs font-semibold text-[#3B0A16]/65">Units Saved / Week</div>
          <div className="text-4xl font-extrabold text-[#D91E3F] mt-2 num">
            <NumberTicker value={isOn ? savedUnits : 0} />
          </div>
          <div className="text-xs text-[#3B0A16]/60 mt-1">Simulated FEFO redistribution</div>
        </div>

        <div className="rounded-3xl p-5 bg-white/80 border border-[#D91E3F]/12">
          <div className="text-xs font-semibold text-[#3B0A16]/65">Wastage Reduction</div>
          <div className="text-4xl font-extrabold text-[#3B0A16] mt-2 num">
            <NumberTicker value={isOn ? reductionPct : 0} />%
          </div>
          <div className="text-xs text-[#3B0A16]/60 mt-1">Synthetic demo estimate</div>
        </div>

        <div className="rounded-3xl p-5 bg-white/80 border border-[#D91E3F]/12">
          <div className="text-xs font-semibold text-[#3B0A16]/65 flex items-center gap-1">
            <ShieldCheck size={14} className="text-emerald-600" /> Annualized Impact
          </div>
          <div className="text-4xl font-extrabold text-[#3B0A16] mt-2 num">
            <NumberTicker value={annualSaved} />
          </div>
          <div className="text-xs text-[#3B0A16]/60 mt-1">~{monthlySaved} units/mo (Simulated)</div>
        </div>
      </div>
    </div>
  )
}
