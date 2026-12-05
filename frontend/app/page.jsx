'use client'
import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Droplets, RotateCcw, Sun, Moon } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/components/api'
import LandingView from '@/components/views/LandingView'
import BankView from '@/components/views/BankView'
import HospitalView from '@/components/views/HospitalView'
import AgentView from '@/components/views/AgentView'
import CoordView from '@/components/views/CoordView'
import ManifestView from '@/components/views/ManifestView'

const NAV_TABS = [
  ['landing', 'Overview'],
  ['bank', 'Blood Bank'],
  ['hospital', 'Hospital'],
  ['agent', 'Agent'],
  ['coord', 'Admin'],
  ['manifest', 'Manifest'],
]

export default function Home() {
  const [dark, setDark] = useState(false)
  const [view, setView] = useState('landing')
  const [tick, setTick] = useState(0)
  const say = useCallback((m, kind) => (kind === 'err' ? toast.error(m) : toast.success(m)), [])

  useEffect(() => {
    let es
    try {
      es = new EventSource('/api/stream')
      es.onmessage = () => setTick((x) => x + 1)
      es.onerror = () => { es.close() }
    } catch {}
    const fallback = setInterval(() => setTick((x) => x + 1), 15000)
    return () => { try { es && es.close() } catch {}; clearInterval(fallback) }
  }, [])

  const reset = async () => {
    try {
      await api.reset('demo')
      setTick((x) => x + 1)
      say('Demo data reset')
    } catch (e) {
      say(e.message, 'err')
    }
  }

  return (
    <div className={dark ? 'min-h-screen bg-scene dark-mode' : 'min-h-screen bg-scene'}>
      <div className="blob w-[520px] h-[520px] bg-rose-200 left-[-140px] top-[-140px]" />
      <div className="blob w-[460px] h-[460px] bg-pink-200 right-[-120px] top-[25%]" />

      {/* Clean, focused top navigation bar */}
      <header className="sticky top-0 z-50 glass-strong !rounded-none border-x-0 border-t-0 px-4 sm:px-8 py-3 no-print">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <button onClick={() => setView('landing')} className="flex items-center gap-3 cursor-pointer text-left">
            <span className="bg-[#D91E3F] rounded-2xl p-2.5 shadow-md shadow-[#D91E3F]/25">
              <Droplets size={20} className="text-white fill-white/25" />
            </span>
            <div>
              <div className="font-serif-display font-extrabold text-xl leading-none text-[#2A0810]">RAKTSETU</div>
              <div className="text-xs font-semibold text-[#D91E3F] mt-0.5 hidden sm:block">Connecting Blood Banks. Saving Every Unit.</div>
            </div>
          </button>

          {/* Role / Section Switcher */}
          <nav className="flex flex-wrap gap-1.5 bg-[#D91E3F]/8 border border-[#D91E3F]/15 rounded-2xl p-1.5">
            {NAV_TABS.map(([key, label]) => {
              const active = view === key
              return (
                <button
                  key={key}
                  onClick={() => setView(key)}
                  className={`text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl transition cursor-pointer ${
                    active
                      ? 'bg-[#D91E3F] text-white shadow-sm'
                      : 'text-[#2A0810]/80 hover:text-[#D91E3F] hover:bg-white/75'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </nav>

          {/* Minimal utility controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={reset}
              title="Reset demo data"
              className="text-xs sm:text-sm bg-white border border-[#D91E3F]/20 hover:border-[#D91E3F]/45 rounded-xl px-3 py-2 flex items-center gap-1.5 text-[#2A0810] font-semibold cursor-pointer"
            >
              <RotateCcw size={14} /> Reset
            </button>
            <button
              onClick={() => setDark(!dark)}
              title="Toggle light/dark"
              className="bg-white border border-[#D91E3F]/20 rounded-xl p-2 text-[#2A0810] cursor-pointer"
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 p-4 sm:p-6 md:p-8 max-w-[1280px] w-full mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {view === 'landing' && <LandingView tick={tick} onNavigate={(v) => setView(v)} />}
            {view === 'bank' && <BankView tick={tick} say={say} lang="en" threeD={false} />}
            {view === 'hospital' && <HospitalView tick={tick} say={say} lang="en" />}
            {view === 'agent' && <AgentView tick={tick} say={say} lang="en" />}
            {view === 'coord' && <CoordView tick={tick} say={say} lang="en" go={(v) => setView(v)} />}
            {view === 'manifest' && <ManifestView tick={tick} say={say} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
