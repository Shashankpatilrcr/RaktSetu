'use client'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts'
import { FileText, Users, AlertCircle, PackageCheck } from 'lucide-react'
import { api, daysLeft, speak } from '@/components/api'
import ImpactCounter from '@/components/ImpactCounter'
import StatusPill from '@/components/StatusPill'
import { GlassCard, Btn, Chip, Skeleton, NumberTicker } from '@/components/ui'

const RouteMap = dynamic(() => import('@/components/RouteMap'), { ssr: false })

export default function CoordView({ tick, say, lang, go }) {
  const [ov, setOv] = useState(null)
  const [sites, setSites] = useState([])
  const [units, setUnits] = useState([])
  const [transfers, setTransfers] = useState([])
  const [fleet, setFleet] = useState([])
  const [aiAgents, setAiAgents] = useState([])
  const [brief, setBrief] = useState('')
  const [optOn, setOptOn] = useState(true)

  const load = () => {
    Promise.allSettled([api.overview(), api.sites(), api.units(), api.transfers(), api.agents(), api.aiAgents()])
      .then(([o, s, u, tr, fl, ag]) => {
        if (o.status === 'fulfilled') setOv(o.value)
        if (s.status === 'fulfilled') setSites(s.value)
        if (u.status === 'fulfilled') setUnits(u.value)
        if (tr.status === 'fulfilled') setTransfers(tr.value)
        if (fl.status === 'fulfilled') setFleet(fl.value)
        if (ag.status === 'fulfilled') setAiAgents(ag.value.agents || ag.value)
      })
  }

  useEffect(() => { load() }, [tick, lang])
  if (!ov) return <Skeleton h={200} />

  const expiringUnits = units.filter(u => u.status === 'available' && daysLeft(u.expires_at) <= 3)
  const shortages = sites.filter(s => s.type !== 'hospital' && units.filter(u => u.site_id === s.id && u.status === 'available').length < s.safety_stock)
  const onShiftAgents = fleet.filter(a => a.status === 'on_shift')

  const perSite = sites.map(s => ({
    name: s.name.split('·')[0].trim(),
    stock: units.filter(u => u.site_id === s.id && u.status === 'available').length,
    demand: Math.round(s.daily_demand * 7),
  }))

  const trend = Array.from({ length: 7 }, (_, i) => ({
    d: `D${i + 1}`,
    off: Math.round((ov.waste_off / 30) * (i + 1)),
    on: Math.round((ov.waste_on / 30) * (i + 1)),
  }))

  const redPct = ov.waste_off > 0 ? Math.round((ov.units_saved / ov.waste_off) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          ['Active Transfers', transfers.filter(t => t.status !== 'closed').length, PackageCheck, 'red'],
          ['Expiring Units (≤3d)', expiringUnits.length, AlertCircle, 'amber'],
          ['Sites Below Safety', shortages.length, AlertCircle, 'red'],
          ['Agents On Shift', `${onShiftAgents.length}/${fleet.length}`, Users, 'green'],
        ].map(([label, val, Icon, color]) => (
          <GlassCard key={label} className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-[#3B0A16]/65">{label}</div>
              <div className="text-3xl font-extrabold text-[#3B0A16] mt-1 num">
                {typeof val === 'number' ? <NumberTicker value={val} /> : val}
              </div>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-[#D91E3F]/10 flex items-center justify-center text-[#D91E3F]">
              <Icon size={20} />
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Interactive RouteMap */}
      <RouteMap sites={sites} transfers={transfers} agents={fleet} />

      {/* Before / After Impact Simulation */}
      <ImpactCounter
        offWasted={ov.waste_off}
        onWasted={ov.waste_on}
        savedUnits={ov.units_saved}
        reductionPct={redPct}
        externalOn={optOn}
        onToggle={setOptOn}
      />

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-5">
        <GlassCard>
          <h3 className="font-serif-display text-xl font-bold text-[#3B0A16] mb-2">Stock vs 7-Day Demand</h3>
          <div style={{ height: 230 }}>
            <ResponsiveContainer>
              <BarChart data={perSite}>
                <XAxis dataKey="name" tick={{ fill: '#3B0A16', fontSize: 10 }} interval={0} />
                <YAxis tick={{ fill: '#3B0A16', fontSize: 10 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="stock" fill="#0D9488" radius={[6, 6, 0, 0]} name="Available" />
                <Bar dataKey="demand" fill="#D91E3F" radius={[6, 6, 0, 0]} name="7d Demand" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
        <GlassCard>
          <h3 className="font-serif-display text-xl font-bold text-[#3B0A16] mb-2">Cumulative Waste: OFF vs ON</h3>
          <div style={{ height: 230 }}>
            <ResponsiveContainer>
              <LineChart data={trend}>
                <XAxis dataKey="d" tick={{ fill: '#3B0A16', fontSize: 10 }} />
                <YAxis tick={{ fill: '#3B0A16', fontSize: 10 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="off" stroke="#D91E3F" strokeWidth={2.5} name="Optimizer OFF" dot={false} />
                <Line type="monotone" dataKey="on" stroke="#10B981" strokeWidth={2.5} name="Optimizer ON" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Active Transfers + Generate Manifest */}
      <GlassCard className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif-display text-xl font-bold text-[#3B0A16]">Transfers & Compliance Manifests</h3>
          <Btn small kind="ghost" onClick={async () => { try { const b = await api.aiBriefing(lang); setBrief(b.brief); speak(b.brief, lang) } catch (e) { say(e.message, 'err') } }}>
            🤖 AI Briefing
          </Btn>
        </div>
        {brief && <div className="text-xs bg-rose-50/70 border border-[#D91E3F]/15 rounded-2xl p-3 text-[#3B0A16]">{brief}</div>}

        {transfers.map(tr => (
          <div key={tr.id} className="flex flex-wrap items-center justify-between gap-3 bg-white/85 border border-[#D91E3F]/12 rounded-2xl p-3.5 text-sm">
            <div>
              <div className="font-bold text-[#3B0A16]">{tr.id} · {tr.from_site} → {tr.to_site}</div>
              <div className="text-xs text-[#3B0A16]/65 num">{tr.units}× {tr.component} · {tr.type} · SBTC: {tr.sbtc_reference || 'Pending (Simulated)'}</div>
            </div>
            <div className="flex items-center gap-2">
              <StatusPill status={tr.status} label={tr.status} />
              <Btn small kind="ghost" onClick={async () => {
                try {
                  const res = await api.generateManifest(tr.id)
                  say(`Manifest ${res.manifest.id} ready (Simulated)`)
                  if (go) go('manifest')
                } catch (e) { say(e.message, 'err') }
              }}>
                <span className="flex items-center gap-1"><FileText size={13} /> {tr.manifest_id ? 'View Manifest' : 'Generate Manifest'}</span>
              </Btn>
            </div>
          </div>
        ))}
      </GlassCard>

      {/* AI Agents Kill Switch */}
      <GlassCard className="space-y-2">
        <h3 className="font-serif-display text-xl font-bold text-[#3B0A16]">AI Safety Controls (Suggest-Only)</h3>
        {aiAgents.map(a => (
          <div key={a.name} className="flex flex-wrap items-center gap-2 bg-white/80 border border-[#D91E3F]/10 rounded-2xl p-3 text-sm">
            <span className="font-bold text-[#3B0A16]">🤖 {a.name}</span>
            <Chip color={a.killed ? 'red' : 'blue'}>{a.killed ? 'KILLED' : a.autonomy}</Chip>
            <span className="text-xs text-[#3B0A16]/65 flex-1">{a.desc}</span>
            <Btn small kind={a.killed ? 'ok' : 'danger'} onClick={async () => { try { await api.aiKill(a.name, !a.killed); say(a.killed ? `${a.name} restored` : `${a.name} killed`); load() } catch (e) { say(e.message, 'err') } }}>
              {a.killed ? 'Restore' : 'Kill Switch'}
            </Btn>
          </div>
        ))}
      </GlassCard>
    </div>
  )
}
