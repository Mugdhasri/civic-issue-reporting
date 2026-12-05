import { useEffect, useRef, useState } from 'react'
import type { Map as LeafletMap, LayerGroup, LeafletMouseEvent } from 'leaflet'
import type { Report } from '@/lib/civic'
import 'leaflet/dist/leaflet.css'
const noReports: Report[] = []
export function IssueMap({
  reports = noReports,
  position,
  onPick,
}: {
  reports?: Report[]
  position?: [number, number]
  onPick?: (lat: number, lng: number) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const mapRef = useRef<LeafletMap | null>(null)
  const layerRef = useRef<LayerGroup | null>(null)
  const pickRef = useRef(onPick)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    pickRef.current = onPick
  }, [onPick])
  useEffect(() => {
    let disposed = false
    import('leaflet')
      .then((L) => {
        if (disposed || !ref.current) return
        const map = L.map(ref.current).setView([12.923, 77.505], 14)
        mapRef.current = map
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map)
        layerRef.current = L.layerGroup().addTo(map)
        map.on('click', (e: LeafletMouseEvent) =>
          pickRef.current?.(e.latlng.lat, e.latlng.lng),
        )
        setReady(true)
      })
      .catch(() => {
        if (!disposed) setFailed(true)
      })
    return () => {
      disposed = true
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [])
  const latitude = position?.[0]
  const longitude = position?.[1]
  useEffect(() => {
    if (!ready) return
    let disposed = false
    import('leaflet').then((L) => {
      if (disposed || !mapRef.current || !layerRef.current) return
      const map = mapRef.current,
        layer = layerRef.current
      layer.clearLayers()
      const icon = L.divIcon({
        className: 'map-pin',
        html: '<span></span>',
        iconSize: [26, 26],
        iconAnchor: [13, 26],
      })
      reports.forEach((r) => {
        const text = document.createElement('div')
        text.textContent = r.description + ' · ' + r.status
        L.marker([r.latitude, r.longitude], { icon })
          .addTo(layer)
          .bindPopup(text)
      })
      if (latitude !== undefined && longitude !== undefined) {
        L.marker([latitude, longitude], { icon }).addTo(layer)
        map.panTo([latitude, longitude], { animate: false })
      } else if (reports.length) {
        map.fitBounds(
          L.latLngBounds(
            reports.map((r) => [r.latitude, r.longitude] as [number, number]),
          ),
          { padding: [32, 32], maxZoom: 15, animate: false },
        )
      }
    })
    return () => {
      disposed = true
    }
  }, [ready, reports, latitude, longitude])
  return (
    <div>
      <div
        className="issue-map"
        ref={ref}
        aria-label="Interactive issue location map"
      />
      {failed && (
        <p className="field-note" role="status">
          The map could not load. Enter latitude and longitude manually to
          continue.
        </p>
      )}
    </div>
  )
}
