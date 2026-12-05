'use client'
import { useEffect, useState } from 'react'
import { Printer, FileCheck2, ShieldAlert, Thermometer, Clock } from 'lucide-react'
import { api } from '../api'
import StatusPill from '../StatusPill'
import { Btn, Empty } from '../ui'

function MockQR({ value = 'MAN-DEMO-01' }) {
  // Deterministic decorative QR matrix for printable manifest
  const cells = []
  let seed = 0
  for (let i = 0; i < value.length; i++) seed = (seed * 31 + value.charCodeAt(i)) % 997
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const corner = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3)
      const on = corner || ((seed + r * 17 + c * 29) % 3 === 0)
      if (on) cells.push(<rect key={`${r}-${c}`} x={c * 10 + 5} y={r * 10 + 5} width="8" height="8" rx="1.5" fill="#3B0A16" />)
    }
  }
  return (
    <svg width="100" height="100" viewBox="0 0 100 100" className="rounded-2xl border border-[#D91E3F]/20 bg-white p-1.5">
      {cells}
    </svg>
  )
}

export default function ManifestView({ tick, say }) {
  const [transfers, setTransfers] = useState([])
  const [manifests, setManifests] = useState([])
  const [audit, setAudit] = useState([])
  const [selectedId, setSelectedId] = useState('')

  const load = async () => {
    try {
      const [trs, mans, aud] = await Promise.all([api.transfers(), api.manifests(), api.audit()])
      setTransfers(trs)
      setManifests(mans)
      setAudit(aud)
      if (!selectedId && mans.length) setSelectedId(mans[0].transfer_id)
      else if (!selectedId && trs.length) setSelectedId(trs[0].id)
    } catch {}
  }

  useEffect(() => { load() }, [tick])

  const activeMan = manifests.find((m) => m.transfer_id === selectedId) || manifests[0]
  const activeTr = transfers.find((t) => t.id === (activeMan?.transfer_id || selectedId))

  const generate = async (trid) => {
    try {
      const res = await api.generateManifest(trid)
      say(`Manifest ${res.manifest.id} generated (Simulated)`)
      setSelectedId(trid)
      load()
    } catch (e) {
      say(e.message, 'err')
    }
  }

  let unitIds = []
  try { unitIds = JSON.parse(activeMan?.unit_ids_json || '[]') } catch {}

  return (
    <div className="space-y-6">
      <div className="glass p-5 flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#D91E3F]">Phase 6 · Compliance & Audit</span>
          <h2 className="font-serif-display text-2xl font-bold text-[#3B0A16]">Transfer Compliance Manifest</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="text-sm bg-white border border-[#D91E3F]/20 rounded-xl px-3 py-2 text-[#3B0A16]"
          >
            {transfers.map((tr) => (
              <option key={tr.id} value={tr.id}>
                {tr.id} · {tr.from_site} → {tr.to_site} ({tr.units}u {tr.component})
              </option>
            ))}
          </select>
          {selectedId && !activeMan && (
            <Btn onClick={() => generate(selectedId)}>Generate Manifest</Btn>
          )}
          <Btn kind="ghost" onClick={() => window.print()} className="flex items-center gap-1.5">
            <Printer size={15} /> Print Manifest
          </Btn>
        </div>
      </div>

      {!activeMan ? (
        <Empty msg="No manifest generated yet for the selected transfer. Select a transfer above and click Generate Manifest." />
      ) : (
        <div className="glass p-6 md:p-8 space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#D91E3F]/15">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#D91E3F]">RAKTSETU Compliance Record</span>
                <StatusPill status="simulated" label="Simulated Prototype Record" />
              </div>
              <h3 className="font-serif-display text-3xl font-bold text-[#3B0A16]">{activeMan.id}</h3>
              <p className="text-xs text-[#3B0A16]/65">Transfer ID: {activeMan.transfer_id} · Created: {new Date(activeMan.created_at).toLocaleString()}</p>
            </div>
            <MockQR value={activeMan.id} />
          </div>

          {/* Core Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="rounded-2xl bg-white/80 border border-[#D91E3F]/12 p-4 space-y-1">
              <div className="text-xs font-semibold text-[#3B0A16]/60">Origin → Destination</div>
              <div className="font-bold text-[#3B0A16]">{activeMan.from_site} → {activeMan.to_site}</div>
              <div className="text-xs text-[#3B0A16]/70">Component: {activeMan.component} · Blood Group: {activeMan.abo_rh}</div>
            </div>

            <div className="rounded-2xl bg-white/80 border border-[#D91E3F]/12 p-4 space-y-1">
              <div className="text-xs font-semibold text-[#3B0A16]/60 flex items-center gap-1">
                <FileCheck2 size={13} className="text-emerald-600" /> Verified TTI Status (Simulated)
              </div>
              <div className="font-bold text-emerald-700">CLEARED (Simulated)</div>
              <div className="text-xs text-[#3B0A16]/70">Ref: {activeMan.tti_report_ref} · Units: {unitIds.join(', ') || 'Assigned FEFO'}</div>
            </div>

            <div className="rounded-2xl bg-white/80 border border-[#D91E3F]/12 p-4 space-y-1">
              <div className="text-xs font-semibold text-[#3B0A16]/60 flex items-center gap-1">
                <Thermometer size={13} className="text-[#D91E3F]" /> Transport Temperature (Simulated)
              </div>
              <div className="font-bold text-[#3B0A16]">{activeMan.required_temp_range}</div>
              <div className="text-xs text-[#3B0A16]/70">{activeMan.actual_temp_log}</div>
            </div>

            <div className="rounded-2xl bg-white/80 border border-[#D91E3F]/12 p-4 space-y-1">
              <div className="text-xs font-semibold text-[#3B0A16]/60">Assigned Agent & Handover</div>
              <div className="font-bold text-[#3B0A16]">{activeMan.agent_details}</div>
              <div className="text-xs text-[#3B0A16]/70">{activeMan.handover_status}</div>
            </div>

            <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-4 space-y-1 md:col-span-2">
              <div className="text-xs font-semibold text-amber-900 flex items-center gap-1">
                <ShieldAlert size={13} /> SBTC Bulk-Transfer Intimation Record (Simulated)
              </div>
              <div className="font-bold text-amber-950">
                Status: {activeTr?.sbtc_intimation_status || 'simulated_recorded'} · Ref: {activeTr?.sbtc_reference || 'SBTC-SIM-RECORD'}
              </div>
              <div className="text-xs text-amber-900/80">
                Note: Generating this manifest records a simulated SBTC intimation entry only; it does not submit a live regulatory filing.
              </div>
            </div>
          </div>

          {/* Audit Trail Timeline */}
          <div className="pt-2">
            <h4 className="font-serif-display text-lg font-bold text-[#3B0A16] mb-3 flex items-center gap-2">
              <Clock size={16} className="text-[#D91E3F]" /> Transfer Audit Trail
            </h4>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {audit.slice(0, 12).map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 text-xs bg-white/75 border border-[#D91E3F]/10 rounded-xl px-3.5 py-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#D91E3F]">{a.actor}</span>
                    <span className="font-semibold text-[#3B0A16]">{a.action}</span>
                    {a.entity && <span className="text-[#3B0A16]/65">({a.entity})</span>}
                    {a.detail && <span className="text-[#3B0A16]/65">· {a.detail}</span>}
                  </div>
                  <span className="text-[#3B0A16]/50 num">{new Date(a.ts).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
