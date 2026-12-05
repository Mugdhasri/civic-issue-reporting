import type { Config } from '@netlify/functions'
import { getUser } from '@netlify/identity'
import { getStore } from '@netlify/blobs'
import { eq, desc } from 'drizzle-orm'
import { database } from '../../db/index'
import { reports } from '../../db/schema'
import { categories, statuses } from '../../src/lib/civic'
export default async (req: Request) => {
  const path = new URL(req.url).pathname.replace('/api/', '')
  try {
    const user = await getUser()
    const admin = Boolean(user?.roles?.includes('admin'))
    if (path === 'me')
      return Response.json(
        user ? { id: user.id, email: user.email, admin } : null,
        { headers: { 'Cache-Control': 'private, no-store', Vary: 'Cookie' } },
      )
    if (path.startsWith('photo/') && req.method === 'GET') {
      const key = path.slice(6)
      if (!/^[a-f0-9-]+\.jpg$/.test(key))
        return new Response('Not found', { status: 404 })
      const data = await getStore({
        name: 'civic-photos',
        consistency: 'strong',
      }).get(key, { type: 'arrayBuffer' })
      return data
        ? new Response(data, {
            headers: {
              'Content-Type': 'image/jpeg',
              'Cache-Control': 'public, max-age=86400',
              'X-Content-Type-Options': 'nosniff',
            },
          })
        : new Response('Not found', { status: 404 })
    }
    if (path === 'reports' && req.method === 'GET') {
      const rows = await database()
        .select()
        .from(reports)
        .orderBy(desc(reports.createdAt))
      const mine = new URL(req.url).searchParams.get('mine') === '1'
      if (mine && !user)
        return Response.json(
          { error: 'Sign in to view your reports.' },
          { status: 401 },
        )
      return Response.json(
        rows
          .filter((r) => !mine || r.ownerId === user?.id)
          .map(({ ownerId: _, ...r }) => r),
      )
    }
    if (!user)
      return Response.json(
        { error: 'Please sign in to continue.' },
        { status: 401 },
      )
    if (
      req.headers.get('origin') &&
      req.headers.get('origin') !== new URL(req.url).origin
    )
      return Response.json(
        { error: 'Invalid request origin.' },
        { status: 403 },
      )
    if (path === 'upload' && req.method === 'POST') {
      const bytes = new Uint8Array(await req.arrayBuffer())
      if (
        bytes.length > 3 * 1024 * 1024 ||
        bytes.length < 4 ||
        bytes[0] !== 255 ||
        bytes[1] !== 216 ||
        bytes[2] !== 255
      )
        return Response.json(
          { error: 'Choose a JPEG photo smaller than 3 MB.' },
          { status: 400 },
        )
      const key = crypto.randomUUID() + '.jpg'
      await getStore({ name: 'civic-photos', consistency: 'strong' }).set(
        key,
        bytes.buffer,
      )
      return Response.json({ url: '/api/photo/' + key })
    }
    if (path === 'reports' && req.method === 'POST') {
      const b = await req.json()
      if (
        !categories.includes(b.category) ||
        typeof b.description !== 'string' ||
        b.description.trim().length < 10 ||
        b.description.length > 2000 ||
        typeof b.location !== 'string' ||
        !b.location.trim() ||
        b.location.length > 250 ||
        !Number.isFinite(b.latitude) ||
        Math.abs(b.latitude) > 90 ||
        !Number.isFinite(b.longitude) ||
        Math.abs(b.longitude) > 180 ||
        !/^\/api\/photo\/[a-f0-9-]+\.jpg$/.test(b.photoUrl)
      )
        return Response.json(
          { error: 'Check your photo, category, description, and location.' },
          { status: 400 },
        )
      const [row] = await database()
        .insert(reports)
        .values({
          id: 'CS-' + crypto.randomUUID().toUpperCase(),
          ownerId: user.id,
          category: b.category,
          description: b.description.trim(),
          location: b.location.trim(),
          latitude: b.latitude,
          longitude: b.longitude,
          photoUrl: b.photoUrl,
        })
        .returning()
      const { ownerId: _, ...report } = row
      return Response.json(report, { status: 201 })
    }
    if (path.startsWith('reports/') && req.method === 'PATCH') {
      if (!admin)
        return Response.json(
          { error: 'Administrator permission required.' },
          { status: 403 },
        )
      const b = await req.json()
      if (
        !statuses.includes(b.status) ||
        typeof b.note !== 'string' ||
        b.note.length > 2000 ||
        (b.status === 'Rejected' && !b.note.trim()) ||
        (b.status === 'Resolved' &&
          !/^\/api\/photo\/[a-f0-9-]+\.jpg$/.test(b.afterPhotoUrl || ''))
      )
        return Response.json(
          {
            error:
              'Add a valid status, a rejection reason, or a resolution photo as appropriate.',
          },
          { status: 400 },
        )
      const [row] = await database()
        .update(reports)
        .set({
          status: b.status,
          note: b.note,
          afterPhotoUrl: b.afterPhotoUrl || null,
          updatedAt: new Date(),
        })
        .where(eq(reports.id, decodeURIComponent(path.slice(8))))
        .returning()
      if (!row)
        return Response.json({ error: 'Report not found.' }, { status: 404 })
      const { ownerId: _, ...report } = row
      return Response.json(report)
    }
    return Response.json({ error: 'Not found' }, { status: 404 })
  } catch {
    return Response.json(
      { error: 'Unable to complete this request. Please try again shortly.' },
      { status: 500 },
    )
  }
}
export const config: Config = { path: '/api/*' }
