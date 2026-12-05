export const categories = [
  'Pothole / road damage',
  'Garbage accumulation',
  'Damaged streetlight',
  'Drainage overflow',
  'Water leakage',
  'Other civic issue',
]
export const statuses = [
  'Submitted',
  'Under Review',
  'In Progress',
  'Resolved',
  'Rejected',
]
export type Report = {
  id: string
  category: string
  description: string
  location: string
  latitude: number
  longitude: number
  photoUrl: string
  status: string
  priority: string
  note: string
  afterPhotoUrl?: string | null
  createdAt: string
}
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}
let refreshingSession: Promise<unknown> | undefined
export async function api(path: string, options: RequestInit = {}) {
  if (typeof window !== 'undefined') {
    const { refreshSession } = await import('@netlify/identity')
    refreshingSession ??= refreshSession().finally(() => {
      refreshingSession = undefined
    })
    await refreshingSession
  }
  const res = await fetch('/api/' + path, {
    ...options,
    credentials: 'same-origin',
    cache: 'no-store',
  })
  const data = await res.json().catch(() => {
    throw new Error(
      'The service returned an unexpected response. Please try again.',
    )
  })
  if (!res.ok)
    throw new ApiError(
      data.error || 'Something went wrong. Please try again.',
      res.status,
    )
  return data
}
export const samples: Report[] = [
  {
    id: 'DEMO-01',
    category: categories[0],
    description: 'Pothole near the main college entrance',
    location: 'College Road, Bengaluru',
    latitude: 12.923,
    longitude: 77.501,
    photoUrl:
      'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=700&q=80',
    status: 'In Progress',
    priority: 'Standard',
    note: 'Sample report for demonstration.',
    createdAt: '2026-10-28T08:30:00Z',
  },
  {
    id: 'DEMO-02',
    category: categories[1],
    description: 'Garbage collection needed beside the park',
    location: 'Community Park, Bengaluru',
    latitude: 12.927,
    longitude: 77.506,
    photoUrl:
      'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=700&q=80',
    status: 'Submitted',
    priority: 'Standard',
    note: 'Sample report for demonstration.',
    createdAt: '2026-10-29T10:00:00Z',
  },
  {
    id: 'DEMO-03',
    category: categories[2],
    description: 'Streetlight is not working after sunset',
    location: '8th Cross, Bengaluru',
    latitude: 12.919,
    longitude: 77.51,
    photoUrl:
      'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=80',
    status: 'Resolved',
    priority: 'Standard',
    note: 'Sample report for demonstration.',
    createdAt: '2026-10-27T14:00:00Z',
  },
]
