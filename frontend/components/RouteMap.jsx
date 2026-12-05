'use client'
import { useEffect, useRef } from 'react'
import L from 'leaflet'
import StatusPill from './StatusPill'

export default function RouteMap({ sites = [], transfers = [], agents = [] }) {
  const mapRef = useRef(null)
  const instRef = useRef(null)
  const layerRef = useRef(null)

  useEffect(() => {
    if (!mapRef.current || instRef.current) return
    const map = L.map(mapRef.current, { zoomControl: true }).setView([12.965, 77.615], 12)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)
    instRef.current = map
    layerRef.current = L.layerGroup().addTo(map)
    return () => {
      map.remove()
      instRef.current = null
    }
  }, [])

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    layer.clearLayers()

    const byId = Object.fromEntries(sites.map((s) => [s.id, s]))

    // Pulsing site markers
    sites.forEach((s) => {
      const isHosp = s.type === 'hospital'
      const color = isHosp ? '#0D9488' : '#D91E3F'
      const icon = L.divIcon({
        className: 'rakt-pulse-marker',
        html: `<div style="position:relative;width:16px;height:16px;">
          <span class="rakt-pulse-ring" style="border-color:${color};"></span>
          <span style="display:block;width:16px;height:16px;border-radius:9999px;background:${color};border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.25);"></span>
        </div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      })
      L.marker([s.lat, s.lng], { icon })
        .bindPopup(`<b>${s.name}</b><br/>Type: ${s.type}<br/>Safety stock: ${s.safety_stock}`)
        .addTo(layer)
    })

    // Dotted transfer routes with midpoint blood-drop agent
    transfers.forEach((tr) => {
      const a = byId[tr.from_site]
      const b = byId[tr.to_site]
      if (!a || !b) return
      L.polyline([[a.lat, a.lng], [b.lat, b.lng]], {
        color: '#D91E3F',
        weight: 3,
        dashArray: '7, 8',
        opacity: 0.85,
      }).addTo(layer)

      const midLat = (a.lat + b.lat) / 2
      const midLng = (a.lng + b.lng) / 2
      const dropIcon = L.divIcon({
        className: '',
        html: `<div style="background:#D91E3F;color:#fff;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;border:2px solid #fff;box-shadow:0 4px 12px rgba(217,30,63,.35);white-space:nowrap;">🩸 ${tr.units}u · ETA ~22m</div>`,
        iconSize: [110, 26],
        iconAnchor: [55, 13],
      })
      L.marker([midLat, midLng], { icon: dropIcon }).addTo(layer)
    })

    // Agent positions
    agents.forEach((ag) => {
      if (!ag.last_lat || !ag.last_lng) return
      const agIcon = L.divIcon({
        className: '',
        html: `<div style="width:12px;height:12px;border-radius:999px;background:#3B0A16;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      })
      L.marker([ag.last_lat, ag.last_lng], { icon: agIcon })
        .bindPopup(`<b>${ag.name}</b><br/>${ag.vehicle} · ${ag.status}`)
        .addTo(layer)
    })
  }, [sites, transfers, agents])

  return (
    <div className="glass p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="font-serif-display text-xl font-bold text-[#3B0A16]">Live Network & Transfer Routes</h3>
          <p className="text-xs text-[#3B0A16]/65">Fixed/demo Bengaluru coordinates · Crimson = Blood Banks · Mint = Hospitals</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill status="in_transit" label={`${transfers.length} active route(s)`} />
          <StatusPill status="simulated" label="Simulated GPS / ETA" />
        </div>
      </div>
      <div ref={mapRef} className="w-full h-[360px] rounded-3xl border border-[#D91E3F]/15 overflow-hidden" />
    </div>
  )
}
