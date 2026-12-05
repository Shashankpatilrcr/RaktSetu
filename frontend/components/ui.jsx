'use client'
import { useRef, useState, useEffect } from 'react'
import { motion } from 'framer-motion'

export function Chip({ children, color = 'slate' }) {
  const map = {
    green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-rose-50 text-[#D91E3F] border-rose-200',
    blue: 'bg-sky-50 text-sky-800 border-sky-200',
    slate: 'bg-[#3B0A16]/5 text-[#3B0A16] border-[#3B0A16]/15',
    violet: 'bg-violet-50 text-violet-800 border-violet-200',
  }
  return <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border num ${map[color] || map.slate}`}>{children}</span>
}

export function Btn({ children, onClick, kind = 'primary', disabled, small, className = '', type = 'button' }) {
  const k = {
    primary: 'bg-[#D91E3F] hover:bg-[#b91533] text-white shadow-md shadow-[#D91E3F]/25',
    ghost: 'bg-white/80 hover:bg-white text-[#3B0A16] border border-[#D91E3F]/20',
    danger: 'bg-rose-50 hover:bg-rose-100 text-[#D91E3F] border border-rose-200',
    ok: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20',
  }[kind]
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`btn-droplet ${k} ${small ? 'text-xs px-3 py-1.5' : 'text-sm px-4 py-2.5'} rounded-2xl font-semibold transition disabled:opacity-40 cursor-pointer ${className}`}
    >
      {children}
    </button>
  )
}

export function GlassCard({ children, className = '', tilt = false, threeD = false, spotlight = false }) {
  const ref = useRef(null)
  const onMove = (e) => {
    if (!(tilt && threeD) || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    ref.current.style.transform = `rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateZ(4px)`
  }
  const reset = () => { if (ref.current) ref.current.style.transform = '' }
  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className={`glass ${tilt && threeD ? 'tilt' : ''} ${spotlight ? 'beam' : ''} p-5 sm:p-6 min-w-0 break-words ${className}`}
    >
      {children}
    </div>
  )
}

export function Skeleton({ h = 80 }) {
  return <div className="skel glass" style={{ height: h }} />
}

export function Empty({ msg }) {
  return <div className="glass p-6 text-center text-sm text-[#3B0A16]/70">{msg}</div>
}

export function NumberTicker({ value, className = '' }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    let r
    const t0 = performance.now()
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 900)
      setV(Math.round(value * (1 - Math.pow(1 - p, 3))))
      if (p < 1) r = requestAnimationFrame(step)
    }
    r = requestAnimationFrame(step)
    return () => cancelAnimationFrame(r)
  }, [value])
  return (
    <motion.span key={value} initial={{ scale: 1.08, opacity: 0.7 }} animate={{ scale: 1, opacity: 1 }} className={`num ${className}`}>
      {v}
    </motion.span>
  )
}

export function CountdownRing({ frac, label }) {
  const R = 22, C = 2 * Math.PI * R
  return (
    <div className="flex items-center gap-2">
      <svg width="56" height="56" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r={R} fill="none" stroke="rgba(217,30,63,0.15)" strokeWidth="6" />
        <circle cx="28" cy="28" r={R} fill="none" stroke="#D91E3F" strokeWidth="6" strokeDasharray={C} strokeDashoffset={C * (1 - Math.max(0, Math.min(1, frac)))} strokeLinecap="round" className="count-ring" />
        <text x="28" y="33" textAnchor="middle" fill="#3B0A16" fontSize="13" fontWeight="700">{label}</text>
      </svg>
    </div>
  )
}

export function RulesStrip({ lang, t }) {
  return (
    <div className="glass px-4 py-2.5 text-xs leading-5 flex flex-wrap gap-x-5 gap-y-1 text-[#3B0A16]/85">
      <span className="font-medium">🛡️ {t(lang, 'approveHuman')}</span>
      <span>🏥 Licensed sites only · Synthetic prototype data</span>
      <span>❄️ {t(lang, 'plateletsCold')}</span>
      <span>💰 {t(lang, 'fee')}</span>
    </div>
  )
}
