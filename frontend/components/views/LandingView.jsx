'use client'
import { lazy, Suspense, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Activity, RefreshCw, ShieldCheck, Building2, Truck } from 'lucide-react'
import { api, daysLeft } from '../api'
import BloodBag from '../BloodBag'
import ImpactCounter from '../ImpactCounter'
import StatusPill from '../StatusPill'
import { Btn, NumberTicker } from '../ui'

const Hero3DBag = lazy(() => import('../Hero3DBag'))
const ALL_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']

export default function LandingView({ tick, onNavigate }) {
  const [units, setUnits] = useState([])
  const [sites, setSites] = useState([])
  const [sim, setSim] = useState({ off: { wasted: 14 }, on: { wasted: 2, saved: 12 } })
  const [optOn, setOptOn] = useState(true)

  useEffect(() => {
    api.units().then(setUnits).catch(() => {})
    api.sites().then(setSites).catch(() => {})
    api.simulate(7).then(setSim).catch(() => {})
  }, [tick])

  const staleSites = sites.filter((s) => (Date.now() - new Date(s.last_updated).getTime()) / 3600000 > 12)
  const bankCount = sites.filter((s) => s.type === 'bank').length || 6
  const hospCount = sites.filter((s) => s.type === 'hospital').length || 2

  const groupCards = ALL_GROUPS.map((grp) => {
    const matching = units.filter((u) => u.abo_rh === grp && u.status === 'available')
    const minDays = matching.length ? Math.min(...matching.map((u) => daysLeft(u.expires_at))) : 4.5
    const risk = matching.length === 0 ? 'stale' : minDays < 2 ? 'critical' : minDays < 3.5 ? 'expiring' : 'healthy'
    return {
      group: grp,
      units: matching.length,
      risk,
      stale: grp === 'AB-' && staleSites.length > 0,
      expiryLabel: matching.length ? `${minDays.toFixed(1)}d min shelf` : 'No stock',
    }
  })

  const offW = sim?.off?.wasted ?? 14
  const onW = sim?.on?.wasted ?? 2
  const saved = sim?.on?.saved ?? Math.max(0, offW - onW)
  const pct = offW > 0 ? Math.round((saved / offW) * 100) : 0

  return (
    <div className="space-y-12 pb-12">
      {/* HERO: Problem + Solution + 3D Bag */}
      <section className="glass p-7 sm:p-10 md:p-12 relative overflow-hidden">
        <svg viewBox="0 0 800 70" className="w-full h-12 opacity-25 mb-4 pointer-events-none" preserveAspectRatio="none">
          <path
            d="M0,35 L180,35 L205,15 L225,58 L248,6 L270,62 L290,35 L460,35 L485,15 L505,58 L528,6 L550,62 L570,35 L800,35"
            fill="none"
            stroke="#D91E3F"
            strokeWidth="2.5"
            className="animate-ecg"
          />
        </svg>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusPill status="simulated" label="Synthetic Prototype · Human-Approved Transfers" />
            </div>

            <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#2A0810] leading-[1.2] tracking-normal">
              Stop Blood Expiry <span className="text-[#D91E3F] block sm:inline">Before It Happens.</span>
            </h1>

            <p className="text-lg text-[#2A0810]/85 max-w-2xl leading-relaxed font-normal">
              Platelets expire in 5 days. One blood bank discards unused units while a hospital 6 km away faces a shortage.
              <strong className="font-semibold text-[#2A0810]"> RAKTSETU</strong> forecasts expiry, recommends safe <strong className="font-semibold">Swap / Give / Take Back</strong> moves, and tracks verified cold-chain delivery.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Btn onClick={() => onNavigate('bank')} className="animate-heartbeat flex items-center gap-2 px-6 py-3.5 text-base">
                Open Blood Bank Dashboard <ArrowRight size={18} />
              </Btn>
              <Btn kind="ghost" onClick={() => onNavigate('hospital')} className="px-6 py-3.5 text-base">
                Hospital Blood Search
              </Btn>
            </div>

            {/* 3 Bold KPI Counters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#D91E3F]/15">
              <div className="bg-white/75 rounded-2xl p-4 border border-[#D91E3F]/10">
                <div className="text-3xl sm:text-4xl font-extrabold text-[#D91E3F] num"><NumberTicker value={units.length || 39} /></div>
                <div className="text-sm font-semibold text-[#2A0810]/75 mt-1">Live Units Tracked</div>
              </div>
              <div className="bg-white/75 rounded-2xl p-4 border border-[#D91E3F]/10">
                <div className="text-3xl sm:text-4xl font-extrabold text-[#2A0810] num"><NumberTicker value={bankCount} /> + <NumberTicker value={hospCount} /></div>
                <div className="text-sm font-semibold text-[#2A0810]/75 mt-1">Banks & Hospitals</div>
              </div>
              <div className="bg-white/75 rounded-2xl p-4 border border-[#D91E3F]/10">
                <div className="text-3xl sm:text-4xl font-extrabold text-emerald-700 num"><NumberTicker value={pct} />%</div>
                <div className="text-sm font-semibold text-[#2A0810]/75 mt-1">Waste Reduced (Sim)</div>
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-5">
            <Suspense fallback={<div className="glass h-[360px] flex items-center justify-center text-sm text-[#2A0810]/60">Loading 3D Blood Bag…</div>}>
              <Hero3DBag />
            </Suspense>
          </div>
        </div>
      </section>

      {/* LIVE STOCK PREVIEW: Spacious 4x2 grid */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-[#D91E3F]">Live Network Inventory</span>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#2A0810] mt-1 leading-snug">Blood-Group Stock & Expiry Risk</h2>
          </div>
          <Btn kind="ghost" onClick={() => onNavigate('bank')}>Manage Bank Inventory →</Btn>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {groupCards.map((c) => (
            <BloodBag key={c.group} {...c} onClick={() => onNavigate('bank')} />
          ))}
        </div>
      </section>

      {/* OPTIMIZER OFF / ON IMPACT */}
      <ImpactCounter offWasted={offW} onWasted={onW} savedUnits={saved} reductionPct={pct} externalOn={optOn} onToggle={setOptOn} />

      {/* 3-STEP WORKFLOW + SWAP/GIVE/TAKE BACK */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            badge: '01 · DETECT & GUARDRAIL',
            title: '12h Stale-Data Lock + FEFO',
            desc: 'Tracks remaining shelf life and daily demand. Any bank without a stock refresh in 12h is blocked from swaps until updated.',
            icon: Activity,
          },
          {
            badge: '02 · SWAP / GIVE / TAKE BACK',
            title: 'Human-Approved Ledger',
            desc: 'Swap near-expiry units for fresher ones, Give surplus for component credits on the ledger, or Take Back owed units when needed.',
            icon: RefreshCw,
          },
          {
            badge: '03 · VERIFIED DELIVERY',
            title: 'QR + Temp + OTP + Manifest',
            desc: 'Transfer agents verify QR pickup, log simulated cold-chain temperature (20–24°C / 2–6°C), confirm 4-digit OTP, and generate a printable manifest.',
            icon: ShieldCheck,
          },
        ].map((item) => (
          <div key={item.badge} className="glass p-7 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold tracking-wider text-[#D91E3F]">{item.badge}</span>
              <item.icon size={20} className="text-[#D91E3F]" />
            </div>
            <h3 className="font-serif-display text-2xl font-bold text-[#2A0810]">{item.title}</h3>
            <p className="text-sm sm:text-base text-[#2A0810]/75 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* QUICK ROLE JUMP */}
      <section className="glass p-8 flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#2A0810]">Test Every Role in the Network</h2>
          <p className="text-sm sm:text-base text-[#2A0810]/75">Jump straight into any live workflow using synthetic Bengaluru blood-bank data.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Btn kind="ghost" onClick={() => onNavigate('hospital')} className="flex items-center gap-2"><Building2 size={16} /> Hospital Portal</Btn>
          <Btn kind="ghost" onClick={() => onNavigate('agent')} className="flex items-center gap-2"><Truck size={16} /> Agent App</Btn>
          <Btn onClick={() => onNavigate('coord')}>Admin & Live Map →</Btn>
        </div>
      </section>
    </div>
  )
}
