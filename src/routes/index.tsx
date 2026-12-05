import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  ArrowRight,
  Plus,
  MapPin,
  Check,
  Leaf,
  Camera,
  ChevronRight,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Layers,
  Menu,
  X,
  Trash2,
  Construction,
  Lightbulb,
  Droplets,
  LocateFixed,
  ImagePlus,
  LogOut,
  Search,
  ClipboardList,
  Heart,
  Building2,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Neighborhood } from '@/components/Neighborhood'
import { IssueMap } from '@/components/IssueMap'
import { api, ApiError, categories, statuses, samples } from '@/lib/civic'
import type { Report } from '@/lib/civic'
import {
  login,
  signup,
  logout,
  handleAuthCallback,
  requestPasswordRecovery,
  updateUser,
  acceptInvite,
  onAuthChange,
  getUser,
  refreshSession,
} from '@netlify/identity'
export const Route = createFileRoute('/')({ component: App })
type Me = { id: string; email: string; admin: boolean } | null
const categoryIcons = [
  Construction,
  Trash2,
  Lightbulb,
  Droplets,
  Droplets,
  Building2,
]
const shortNames = [
  'Roads & potholes',
  'Garbage & waste',
  'Streetlights',
  'Drainage',
  'Water leakage',
  'Other issues',
]
function App() {
  const [page, setPage] = useState('home'),
    [user, setUser] = useState<Me>(null),
    [reports, setReports] = useState<Report[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(''),
    [auth, setAuth] = useState(false),
    [authReady, setAuthReady] = useState(false),
    [authMode, setAuthMode] = useState('login'),
    [invite, setInvite] = useState(''),
    [notice, setNotice] = useState(''),
    [menu, setMenu] = useState(false),
    [selected, setSelected] = useState<Report | null>(null),
    [category, setCategory] = useState(''),
    [status, setStatus] = useState(''),
    [search, setSearch] = useState(''),
    [demo, setDemo] = useState(true),
    [priority, setPriority] = useState('')
  function navigate(p: string) {
    setPage(p)
    setCategory('')
    setStatus('')
    setSearch('')
    setPriority('')
    setMenu(false)
    window.history.pushState({}, '', p === 'home' ? '/' : '/?page=' + p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  async function refresh() {
    setLoading(true)
    setError('')
    try {
      const [rows, me] = await Promise.allSettled([api('reports'), api('me')])
      if (me.status === 'fulfilled') setUser(me.value)
      if (rows.status === 'fulfilled') setReports(rows.value)
      else throw rows.reason
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    setPage(new URLSearchParams(window.location.search).get('page') || 'home')
    const pop = () =>
      setPage(new URLSearchParams(window.location.search).get('page') || 'home')
    window.addEventListener('popstate', pop)
    const unsubscribe = onAuthChange((event) => {
      if (event === 'logout') setUser(null)
      else if (
        event === 'login' ||
        event === 'token_refresh' ||
        event === 'user_updated'
      ) {
        void api('me')
          .then(setUser)
          .catch(() => {
            setNotice(
              'Could not verify your session. Please try signing in again.',
            )
          })
      }
    })
    handleAuthCallback()
      .then((result) => {
        if (result?.type === 'confirmation') {
          setNotice('Email confirmed. You can now finish your report.')
          setPage('report')
          window.history.replaceState({}, '', '/?page=report')
        }
        if (result?.type === 'recovery') {
          setAuthMode('reset')
          setAuth(true)
        }
        if (result?.type === 'invite') {
          setInvite(result.token || '')
          setAuthMode('invite')
          setAuth(true)
        }
      })
      .catch((e) => setNotice(e.message))
      .finally(async () => {
        await getUser()
        await refreshSession()
        await refresh()
        setAuthReady(true)
      })
    return () => {
      window.removeEventListener('popstate', pop)
      unsubscribe()
    }
  }, [])
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('issue')
    if (id) {
      const row = reports.find((r) => r.id === id)
      if (row) setSelected(row)
    }
  }, [reports])
  const displayed = demo && page !== 'admin' ? samples : reports
  const filtered = displayed.filter(
    (r) =>
      (!category || r.category === category) &&
      (!status || r.status === status) &&
      (!priority || r.priority === priority) &&
      `${r.description} ${r.location} ${r.id}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  )
  const stats = [
    {
      label: 'Issues reported',
      value: reports.length,
      icon: ClipboardList,
      tone: 'green',
    },
    {
      label: 'Under review',
      value: reports.filter((r) =>
        ['Submitted', 'Under Review'].includes(r.status),
      ).length,
      icon: Clock,
      tone: 'amber',
    },
    {
      label: 'In progress',
      value: reports.filter((r) => r.status === 'In Progress').length,
      icon: Construction,
      tone: 'blue',
    },
    {
      label: 'Issues resolved',
      value: reports.filter((r) => r.status === 'Resolved').length,
      icon: CheckCircle2,
      tone: 'green',
    },
  ]
  return (
    <div className="app">
      <header>
        <div className="nav-wrap">
          <a
            className="brand"
            href="/"
            onClick={(e) => {
              e.preventDefault()
              navigate('home')
            }}
          >
            <span className="brand-mark">
              <MapPin size={25} />
              <span />
            </span>
            Civic<span>Sense</span>
            <small>BETTER TOGETHER</small>
          </a>
          <nav className={menu ? 'open' : ''} aria-label="Main navigation">
            {[
              ['home', 'Home'],
              ['report', 'Report an Issue'],
              ['nearby', 'Nearby Issues'],
              ['mine', 'My Reports'],
            ].map(([p, t]) => (
              <a
                key={p}
                className={page === p ? 'active' : ''}
                href={'/?page=' + p}
                onClick={(e) => {
                  e.preventDefault()
                  navigate(p)
                }}
              >
                {t}
              </a>
            ))}
            {user?.admin && (
              <a
                href="/?page=admin"
                onClick={(e) => {
                  e.preventDefault()
                  navigate('admin')
                }}
                className={page === 'admin' ? 'active' : ''}
              >
                Dashboard
              </a>
            )}
          </nav>
          <div className="nav-actions">
            {user ? (
              <button
                className="sign-in"
                onClick={async () => {
                  await logout()
                  setUser(null)
                  setNotice('You have signed out.')
                }}
                title="Sign out"
              >
                <LogOut size={16} />
                <span>Sign out</span>
              </button>
            ) : (
              <button
                className="sign-in"
                onClick={() => {
                  setAuthMode('login')
                  setAuth(true)
                }}
              >
                Sign in <ArrowUpRight size={15} />
              </button>
            )}
            <button
              className="primary nav-report"
              onClick={() => navigate('report')}
            >
              <Plus size={17} /> Report an Issue
            </button>
            <button
              className="mobile-menu"
              aria-label="Toggle menu"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {notice && (
        <div className="notice" role="status">
          {notice}
          <button onClick={() => setNotice('')} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}
      <main key={page} className="page-enter">
        {page === 'home' ? (
          <>
            <section className="hero container">
              <div className="hero-copy">
                <div className="eyebrow">
                  <span /> A SMALL ACTION. A BETTER COMMUNITY.
                </div>
                <h1>
                  Your neighbourhood.
                  <br />
                  Your voice.
                  <br />
                  <em>Our responsibility.</em>
                </h1>
                <p>
                  Spot an issue? Be part of the solution. Report local problems,
                  track their progress, and help make your community a better
                  place to live.
                </p>
                <div className="hero-actions">
                  <button
                    className="primary"
                    onClick={() => navigate('report')}
                  >
                    <Plus size={19} /> Report an Issue{' '}
                    <ArrowUpRight size={18} />
                  </button>
                  <button
                    className="secondary"
                    onClick={() => navigate('nearby')}
                  >
                    <MapPin size={17} /> Explore Nearby Issues
                  </button>
                </div>
                <div className="hero-trust">
                  <span>
                    <ShieldCheck size={16} /> Community-powered
                  </span>
                  <i />
                  <span>
                    <CheckCircle2 size={16} /> Transparent tracking
                  </span>
                </div>
              </div>
              <div className="hero-art">
                <Neighborhood />
                <div className="art-caption">
                  <div className="little-heart">
                    <Heart size={19} />
                  </div>
                  <div>
                    <strong>A better place starts with us.</strong>
                    <span>One report. One step forward.</span>
                  </div>
                  <span className="avatar-stack">
                    <b>A</b>
                    <b>M</b>
                    <b>S</b>
                    <b>+You</b>
                  </span>
                </div>
              </div>
            </section>
            <section
              className="stats container"
              aria-label="Live community statistics"
            >
              {stats.map(({ label, value, icon: Icon, tone }) => (
                <div className="stat" key={label}>
                  <span className={'stat-icon ' + tone}>
                    <Icon size={22} />
                  </span>
                  <div>
                    <strong>{loading ? '—' : value.toLocaleString()}</strong>
                    <span>{label}</span>
                  </div>
                  <span className="stat-label">LIVE</span>
                </div>
              ))}
            </section>
            <section className="section container">
              <div className="section-head">
                <div>
                  <div className="eyebrow">SEE IT. REPORT IT. CHANGE IT.</div>
                  <h2>Small reports. Meaningful change.</h2>
                  <p>
                    From a broken light to a bumpy road, every issue matters.
                  </p>
                </div>
                <span className="subtle-label">What can you report?</span>
              </div>
              <div className="category-grid">
                {categories.map((cat, i) => {
                  const Icon = categoryIcons[i]
                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        navigate('report')
                        setCategory(cat)
                      }}
                    >
                      <span className={'category-icon cat-' + i}>
                        <Icon size={25} strokeWidth={1.6} />
                      </span>
                      <strong>{shortNames[i]}</strong>
                      <ArrowUpRight size={16} />
                    </button>
                  )
                })}
              </div>
            </section>
            <section className="nearby-section">
              <div className="container">
                <div className="section-head">
                  <div>
                    <div className="eyebrow">
                      <MapPin size={13} /> ON YOUR COMMUNITY'S RADAR
                    </div>
                    <h2>Around the neighbourhood</h2>
                    <p>See what’s been reported and follow the progress.</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => navigate('nearby')}
                  >
                    View all issues <ArrowRight size={17} />
                  </button>
                </div>
                <div className="feed-toolbar">
                  <span>
                    <span className="live-dot" />
                    {demo ? 'Demonstration reports' : 'Community reports'}
                  </span>
                  <button
                    className="text-button"
                    onClick={() => setDemo(!demo)}
                  >
                    {demo ? 'Show live reports' : 'Explore sample reports'}{' '}
                    <ChevronRight size={14} />
                  </button>
                </div>
                {error && <ErrorBox message={error} retry={refresh} />}
                <div className="report-grid">
                  {loading ? (
                    <Skeletons />
                  ) : (
                    (demo ? samples : reports.slice(0, 3)).map((r) => (
                      <ReportCard
                        key={r.id}
                        report={r}
                        onClick={() => setSelected(r)}
                      />
                    ))
                  )}
                  {!loading && !demo && !reports.length && (
                    <div className="empty wide">
                      <MapPin />
                      <h3>Your neighbourhood’s next chapter starts here.</h3>
                      <p>
                        There are no live reports yet. Be the first to share an
                        issue, or explore the labelled sample reports.
                      </p>
                      <button
                        className="secondary"
                        onClick={() => setDemo(true)}
                      >
                        Explore sample reports <ArrowRight size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>
            <section className="how container">
              <div>
                <div className="eyebrow">
                  A LITTLE EFFORT. A LASTING DIFFERENCE.
                </div>
                <h2>
                  A better community,
                  <br />
                  in three simple steps.
                </h2>
                <button
                  className="text-button"
                  onClick={() => navigate('report')}
                >
                  Let’s make a difference <ArrowRight size={17} />
                </button>
              </div>
              <div className="steps">
                {[
                  [
                    Camera,
                    'Spot & capture',
                    'Take a photo of the issue you notice.',
                  ],
                  [
                    MapPin,
                    'Pin & report',
                    'Add the location and a few helpful details.',
                  ],
                  [
                    CheckCircle2,
                    'Track the change',
                    'Follow your report from submission to resolution.',
                  ],
                ].map(([Icon, title, desc], i) => {
                  const I = Icon as typeof Camera
                  return (
                    <div className="step" key={i}>
                      <span className="step-num">0{i + 1}</span>
                      <I size={22} />
                      <div>
                        <h3>{String(title)}</h3>
                        <p>{String(desc)}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
            <section className="community-cta container">
              <div>
                <Leaf size={26} />
                <h2>Good neighbours make great neighbourhoods.</h2>
                <p>
                  You don’t need a big platform to make a difference. Just a
                  little civic sense.
                </p>
              </div>
              <button onClick={() => navigate('report')}>
                Make your first report <ArrowUpRight size={18} />
              </button>
            </section>
          </>
        ) : page === 'report' ? (
          <section className="container page-section">
            <div className="page-intro">
              <div className="eyebrow">YOUR VOICE MATTERS</div>
              <h1>Report an issue</h1>
              <p>
                A photo, a location, a little detail. Help your community see
                what needs attention.
              </p>
            </div>
            <ReportForm
              user={user}
              authReady={authReady}
              onSessionExpired={() => setUser(null)}
              initialCategory={category}
              onLogin={() => {
                setAuthMode('login')
                setAuth(true)
              }}
              reports={reports}
              onDone={(r) => {
                void refresh()
                setSelected(r)
                navigate('mine')
              }}
            />
          </section>
        ) : (
          <section className="container page-section">
            <div className="page-intro">
              <div className="eyebrow">
                {page === 'admin'
                  ? 'COMMUNITY MANAGEMENT'
                  : 'EVERY REPORT IS A STEP FORWARD'}
              </div>
              <h1>
                {page === 'mine'
                  ? 'My reports'
                  : page === 'admin'
                    ? 'Administrator dashboard'
                    : 'Nearby issues'}
              </h1>
              <p>
                {page === 'mine'
                  ? 'Follow your contributions and see the latest updates.'
                  : page === 'admin'
                    ? 'Review reports and keep your community informed.'
                    : 'Explore reported issues on the map and in your community.'}
              </p>
            </div>
            {page === 'admin' && !user?.admin ? (
              <div className="empty panel">
                <ShieldCheck />
                <h3>Administrator access</h3>
                <p>
                  Sign in with an account that has been assigned the admin role
                  by the project owner.
                </p>
                <button className="primary" onClick={() => setAuth(true)}>
                  Sign in
                </button>
              </div>
            ) : page === 'mine' ? (
              !user ? (
                <div className="empty panel">
                  <ClipboardList />
                  <h3>Your reports, all in one place.</h3>
                  <p>
                    Sign in to securely track your submissions across devices.
                  </p>
                  <button className="primary" onClick={() => setAuth(true)}>
                    Sign in to continue
                  </button>
                </div>
              ) : (
                <MyReports onSelect={setSelected} />
              )
            ) : (
              <>
                {page === 'admin' && (
                  <div className="stats admin-stats">
                    {stats.map((s) => (
                      <div className="stat" key={s.label}>
                        <s.icon />
                        <div>
                          <strong>{s.value}</strong>
                          <span>{s.label}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="filters">
                  <label className="search">
                    <Search size={17} />
                    <input
                      placeholder="Search reports or locations…"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </label>
                  <select
                    aria-label="Category filter"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="">All categories</option>
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Status filter"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="">All statuses</option>
                    {statuses.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  {page === 'admin' && (
                    <select
                      aria-label="Priority filter"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                    >
                      <option value="">All priorities</option>
                      <option>Standard</option>
                    </select>
                  )}
                  {page !== 'admin' && (
                    <button
                      className="secondary"
                      onClick={() => setDemo(!demo)}
                    >
                      {demo ? 'Live reports' : 'Sample reports'}
                    </button>
                  )}
                </div>
                {demo && page !== 'admin' && (
                  <p className="demo-note">
                    Demonstration data — these are example complaints, not live
                    submissions.
                  </p>
                )}
                {error && <ErrorBox message={error} retry={refresh} />}
                {page !== 'admin' && <IssueMap reports={filtered} />}
                <div className="results-title">
                  <h3>
                    {demo && page !== 'admin' ? 'Sample' : 'Community'} reports
                  </h3>
                  <span>{filtered.length} issues</span>
                </div>
                <div className="report-grid">
                  {loading ? (
                    <Skeletons />
                  ) : (
                    filtered.map((r) => (
                      <ReportCard
                        key={r.id}
                        report={r}
                        onClick={() => setSelected(r)}
                      />
                    ))
                  )}
                  {!loading && !filtered.length && (
                    <div className="empty wide">
                      <Layers />
                      <h3>No reports found</h3>
                      <p>
                        Try another filter or add the first report in your
                        neighbourhood.
                      </p>
                      <button
                        className="primary"
                        onClick={() => navigate('report')}
                      >
                        Report an Issue
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        )}
      </main>
      <footer className="container">
        <div>
          <a href="/" className="footer-brand">
            <MapPin size={20} /> CivicSense
          </a>
          <p>Built by students. Powered by community.</p>
        </div>
        <p>
          An academic community prototype.
          <br />
          Reports are not sent to municipal authorities.
        </p>
        <button className="text-button" onClick={() => navigate('admin')}>
          <ShieldCheck size={15} /> Administrator access
        </button>
        <span>© {new Date().getFullYear()} CivicSense</span>
      </footer>
      <Dialog open={auth} onOpenChange={setAuth}>
        <DialogContent className="civic-dialog">
          <DialogTitle>
            {authMode === 'signup'
              ? 'Join your community'
              : authMode === 'reset'
                ? 'Set a new password'
                : authMode === 'invite'
                  ? 'Accept your invitation'
                  : 'Welcome to CivicSense'}
          </DialogTitle>
          <DialogDescription>
            One account to report issues and track their progress.
          </DialogDescription>
          <AuthForm
            mode={authMode}
            invite={invite}
            setMode={setAuthMode}
            onSuccess={async (msg) => {
              const me = await api('me')
              if (!me)
                throw new Error(
                  'Your session could not be verified. Confirm your email if required, then sign in again. Your report stays on this page.',
                )
              setUser(me)
              setNotice(msg)
              setAuth(false)
              void refresh()
            }}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
      >
        <DialogContent className="civic-dialog report-dialog">
          <DialogTitle>Report details</DialogTitle>
          <DialogDescription>{selected?.id}</DialogDescription>
          {selected && (
            <ReportDetail
              report={selected}
              admin={!!user?.admin && !selected.id.startsWith('DEMO')}
              onUpdate={(r) => {
                setSelected(r)
                void refresh()
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
function ErrorBox({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="error-box" role="alert">
      {message}
      {retry && <button onClick={retry}>Try again</button>}
    </div>
  )
}
function Skeletons() {
  return (
    <>
      {[1, 2, 3].map((n) => (
        <div className="skeleton" key={n}>
          <div />
          <span />
          <span />
        </div>
      ))}
    </>
  )
}
function ReportCard({
  report: r,
  onClick,
}: {
  report: Report
  onClick: () => void
}) {
  const Icon = categoryIcons[categories.indexOf(r.category)] || MapPin
  return (
    <button className="report-card" onClick={onClick}>
      <div className="report-image">
        <img
          src={r.photoUrl}
          alt={
            r.id.startsWith('DEMO')
              ? 'Illustrative sample photograph'
              : 'Citizen photo of ' + r.category
          }
          loading="lazy"
        />
        <span
          className={'badge ' + r.status.toLowerCase().replaceAll(' ', '-')}
        >
          {r.status === 'Resolved' ? <Check size={12} /> : <span />}
          {r.status}
        </span>
        {r.id.startsWith('DEMO') && <span className="sample-tag">SAMPLE</span>}
      </div>
      <div className="report-body">
        <span className="report-category">
          <Icon size={13} />
          {r.category}
        </span>
        <h3>{r.description}</h3>
        <p>
          <MapPin size={13} />
          {r.location}
        </p>
        <div className="report-bottom">
          <span>
            {new Date(r.createdAt).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </span>
          <span>
            View report <ArrowUpRight size={15} />
          </span>
        </div>
      </div>
    </button>
  )
}
function AuthForm({
  mode,
  invite,
  setMode,
  onSuccess,
}: {
  mode: string
  invite: string
  setMode: (s: string) => void
  onSuccess: (s: string) => Promise<void>
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [message, setMessage] = useState('')
  return (
    <form
      className="form-stack"
      onSubmit={async (e) => {
        e.preventDefault()
        if (busy) return
        setBusy(true)
        setError('')
        setMessage('')
        const f = new FormData(e.currentTarget)
        try {
          const email = String(f.get('email') || '').trim(),
            password = String(f.get('password'))
          if (mode === 'forgot') {
            await requestPasswordRecovery(email)
            setMessage(
              'Check your inbox for a password reset link. You can keep this page open.',
            )
          } else if (mode === 'reset') {
            await updateUser({ password })
            await onSuccess('Your password has been updated.')
          } else if (mode === 'invite') {
            await acceptInvite(invite, password)
            await onSuccess('Your invitation has been accepted.')
          } else if (mode === 'signup') {
            const u = await signup(email, password, {
              full_name: String(f.get('name')),
            })
            if (!u.confirmedAt) {
              setMessage(
                'Account created. Open the confirmation link in your email, then sign in here to finish your report. Check your spam folder too. Your draft stays on this page.',
              )
              setMode('login')
            } else {
              // Autoconfirm can create the account without establishing a session.
              await login(email, password)
              await onSuccess(
                'Your account is ready. Continue with your report.',
              )
            }
          } else {
            await login(email, password)
            await onSuccess('You’re signed in. Continue with your report.')
          }
        } catch (err) {
          setError((err as Error).message)
        } finally {
          setBusy(false)
        }
      }}
    >
      {message && (
        <div className="auth-message" role="status">
          <CheckCircle2 size={20} />
          <p>{message}</p>
        </div>
      )}
      {mode === 'signup' && (
        <label>
          Your name
          <input name="name" required autoComplete="name" />
        </label>
      )}
      {!['reset', 'invite'].includes(mode) && (
        <label>
          Email address
          <input name="email" type="email" required autoComplete="email" />
        </label>
      )}
      {mode !== 'forgot' && (
        <label>
          Password
          <input
            name="password"
            type="password"
            minLength={8}
            required
            autoComplete={
              mode === 'login' ? 'current-password' : 'new-password'
            }
          />
        </label>
      )}
      {error && <ErrorBox message={error} />}
      <button className="primary" disabled={busy}>
        {busy
          ? 'Please wait…'
          : mode === 'signup'
            ? 'Create account'
            : mode === 'forgot'
              ? 'Send reset email'
              : mode === 'reset'
                ? 'Update password'
                : mode === 'invite'
                  ? 'Accept invitation'
                  : 'Sign in'}
        <ArrowRight size={16} />
      </button>
      <button
        type="button"
        className="text-button"
        onClick={() => {
          setError('')
          setMessage('')
          setMode(mode === 'login' ? 'signup' : 'login')
        }}
      >
        {mode === 'login' ? 'New here? Create an account' : 'Back to sign in'}
      </button>
      {mode === 'login' && (
        <button
          type="button"
          className="text-button"
          onClick={() => setMode('forgot')}
        >
          Forgot password?
        </button>
      )}
    </form>
  )
}
async function preparePhoto(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/'))
    throw new Error('Please select an image.')
  if (file.size > 20 * 1024 * 1024)
    throw new Error('Please choose a photo smaller than 20 MB.')
  const image = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height))
  canvas.width = image.width * scale
  canvas.height = image.height * scale
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) =>
        b
          ? resolve(b)
          : reject(
              new Error('Could not prepare this image. Try a JPEG photo.'),
            ),
      'image/jpeg',
      0.82,
    ),
  )
}
async function uploadPhoto(blob: Blob) {
  return (
    await api('upload', {
      method: 'POST',
      headers: { 'Content-Type': 'image/jpeg' },
      body: blob,
    })
  ).url as string
}
function ReportForm({
  user,
  authReady,
  onSessionExpired,
  initialCategory,
  onLogin,
  reports,
  onDone,
}: {
  user: Me
  authReady: boolean
  onSessionExpired: () => void
  initialCategory: string
  onLogin: () => void
  reports: Report[]
  onDone: (r: Report) => void
}) {
  const [category, setCategory] = useState(initialCategory),
    [photo, setPhoto] = useState<Blob | null>(null),
    [preview, setPreview] = useState(''),
    [description, setDescription] = useState(''),
    [location, setLocation] = useState(''),
    [lat, setLat] = useState(''),
    [lng, setLng] = useState(''),
    [review, setReview] = useState(false),
    [busy, setBusy] = useState(false),
    [gps, setGps] = useState(false),
    [error, setError] = useState(''),
    [gpsNote, setGpsNote] = useState('')
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview)
    },
    [preview],
  )
  const position: [number, number] | undefined =
    lat !== '' &&
    lng !== '' &&
    Number.isFinite(+lat) &&
    Number.isFinite(+lng) &&
    Math.abs(+lat) <= 90 &&
    Math.abs(+lng) <= 180
      ? [+lat, +lng]
      : undefined
  const duplicates = position
    ? reports.filter(
        (r) =>
          r.category === category &&
          !['Resolved', 'Rejected'].includes(r.status) &&
          distance(+lat, +lng, r.latitude, r.longitude) < 200,
      )
    : []
  const choose = async (file?: File) => {
    if (!file) return
    setError('')
    try {
      const blob = await preparePhoto(file)
      if (blob.size > 3 * 1024 * 1024)
        throw new Error(
          'This photo is still too large. Please choose a smaller image.',
        )
      setPhoto(blob)
      setPreview(URL.createObjectURL(blob))
    } catch (e) {
      setError((e as Error).message)
    }
  }
  return (
    <div className="report-layout">
      <form
        className="panel form-stack"
        onSubmit={async (e) => {
          e.preventDefault()
          if (busy || !authReady) return
          setError('')
          if (!user) {
            onLogin()
            return
          }
          if (
            !photo ||
            !category ||
            !position ||
            Math.abs(+lat) > 90 ||
            Math.abs(+lng) > 180 ||
            !location.trim() ||
            description.trim().length < 10
          ) {
            setError(
              'Add a photo, category, at least 10 characters of description, and a valid location.',
            )
            return
          }
          if (!review) {
            setReview(true)
            return
          }
          setBusy(true)
          try {
            const photoUrl = await uploadPhoto(photo)
            const row = await api('reports', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                category,
                description,
                location,
                latitude: +lat,
                longitude: +lng,
                photoUrl,
              }),
            })
            onDone(row)
          } catch (err) {
            if (err instanceof ApiError && err.status === 401) {
              onSessionExpired()
              setError(
                'Your session has expired. Sign in again below; your report is still here.',
              )
            } else setError((err as Error).message)
          } finally {
            setBusy(false)
          }
        }}
      >
        <div className="form-heading">
          <span className="number-bubble">{review ? '✓' : '1'}</span>
          <div>
            <h2>
              {review ? 'Review your report' : 'Tell us what you noticed'}
            </h2>
            <p>
              {review
                ? 'Check the details before you submit.'
                : 'Clear details help everyone understand the issue.'}
            </p>
          </div>
        </div>
        {review ? (
          <>
            <img className="preview" src={preview} alt="Photo to submit" />
            <div className="review-data">
              <span>Category</span>
              <strong>{category}</strong>
              <span>Description</span>
              <p>{description}</p>
              <span>Location</span>
              <p>
                {location}
                <br />
                {Number(lat).toFixed(6)}, {Number(lng).toFixed(6)}
              </p>
            </div>
            <IssueMap position={position} />
            <p className="privacy-note">
              Your photo, description, and location will be visible publicly.
              Avoid faces, number plates, and personal information.
            </p>
          </>
        ) : (
          <>
            <label>
              Issue photo <span className="required">*</span>
            </label>
            <div className="upload-box">
              {preview ? (
                <img
                  className="preview"
                  src={preview}
                  alt="Your selected issue photo"
                />
              ) : (
                <>
                  <span className="upload-icon">
                    <ImagePlus size={28} />
                  </span>
                  <strong>A picture tells the story</strong>
                  <p>Upload a photo or take one on your phone.</p>
                </>
              )}
              <div className="upload-actions">
                <label className="secondary">
                  <ImagePlus size={16} />
                  {preview ? 'Replace photo' : 'Choose photo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void choose(e.target.files?.[0])}
                  />
                </label>
                <label className="secondary">
                  <Camera size={16} />
                  Take photo
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => void choose(e.target.files?.[0])}
                  />
                </label>
              </div>
              <small>Images up to 20 MB · resized for faster reporting</small>
            </div>
            <label>
              Issue category <span className="required">*</span>
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Select a category</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <p className="field-note">
              Choose the category yourself. AI image analysis is not enabled.
            </p>
            <label>
              Description <span className="required">*</span>
              <textarea
                required
                minLength={10}
                maxLength={2000}
                rows={4}
                placeholder="What’s the issue? Include a helpful landmark or any relevant details…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
            <div className="form-heading location-heading">
              <span className="number-bubble">2</span>
              <div>
                <h2>Where is the issue?</h2>
                <p>Use GPS, tap the map, or enter coordinates.</p>
              </div>
            </div>
            <button
              type="button"
              className="secondary gps-button"
              disabled={gps}
              onClick={() => {
                setGpsNote('')
                if (!navigator.geolocation) {
                  setGpsNote(
                    'GPS is not supported. Tap the map or enter coordinates below.',
                  )
                  return
                }
                setGps(true)
                navigator.geolocation.getCurrentPosition(
                  (p) => {
                    setLat(String(p.coords.latitude))
                    setLng(String(p.coords.longitude))
                    setGps(false)
                    setGpsNote(
                      'Location captured. Adjust the pin by tapping the map.',
                    )
                  },
                  () => {
                    setGps(false)
                    setGpsNote(
                      'Location access was denied or unavailable. Tap the map or enter coordinates manually.',
                    )
                  },
                  { enableHighAccuracy: true, timeout: 15000 },
                )
              }}
            >
              <LocateFixed size={17} />
              {gps ? 'Finding your location…' : 'Use My Location'}
            </button>
            {gpsNote && (
              <p role="status" className="field-note">
                {gpsNote}
              </p>
            )}
            <IssueMap
              position={position}
              onPick={(a, b) => {
                setLat(a.toFixed(6))
                setLng(b.toFixed(6))
              }}
            />
            <p className="field-note">
              Tap the map to set or adjust the issue’s location. The initial map
              shows Bengaluru; it is not your detected location.
            </p>
            <div className="coordinate-grid">
              <label>
                Latitude
                <input
                  required
                  type="number"
                  step="any"
                  min={-90}
                  max={90}
                  placeholder="e.g. 12.923"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                />
              </label>
              <label>
                Longitude
                <input
                  required
                  type="number"
                  step="any"
                  min={-180}
                  max={180}
                  placeholder="e.g. 77.505"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                />
              </label>
            </div>
            <label>
              Address or landmark <span className="required">*</span>
              <input
                required
                maxLength={250}
                placeholder="Street, neighbourhood, or nearby landmark"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </label>
          </>
        )}
        {duplicates.length > 0 && (
          <div className="duplicate">
            <strong>
              A similar issue may already be reported within 200 metres.
            </strong>
            {duplicates.map((r) => (
              <a
                key={r.id}
                href={'/?page=nearby&issue=' + encodeURIComponent(r.id)}
                target="_blank"
                rel="noreferrer"
              >
                {r.description} · {r.id} <ArrowUpRight size={13} />
              </a>
            ))}
            <p>You can still submit if this is a different issue.</p>
          </div>
        )}
        {error && <ErrorBox message={error} />}
        <div className="form-submit">
          {review && (
            <button
              type="button"
              disabled={busy}
              className="secondary"
              onClick={() => setReview(false)}
            >
              Edit details
            </button>
          )}
          <button
            className="primary"
            type={user ? 'submit' : 'button'}
            onClick={!user ? onLogin : undefined}
            disabled={busy || !authReady}
          >
            {!authReady
              ? 'Checking your session…'
              : busy
                ? 'Saving your report…'
                : !user
                  ? 'Sign in to continue'
                  : review
                    ? 'Submit report'
                    : 'Review report'}
            <ArrowRight size={17} />
          </button>
        </div>
      </form>
      <aside>
        <div className="aside-card">
          <span className="aside-icon">
            <Leaf />
          </span>
          <h3>
            Good reports lead to
            <br />
            better neighbourhoods.
          </h3>
          <p>A little detail makes a big difference.</p>
          <ul>
            <li>
              <Check size={16} />
              Capture the issue clearly.
            </li>
            <li>
              <Check size={16} />
              Choose the closest category.
            </li>
            <li>
              <Check size={16} />
              Place the pin on the actual issue.
            </li>
            <li>
              <Check size={16} />
              Keep personal details out of photos.
            </li>
          </ul>
          <div className="aside-divider" />
          <ShieldCheck size={22} />
          <h4>Your report, your progress.</h4>
          <p>Get a unique complaint ID and track updates in My Reports.</p>
        </div>
        <p className="privacy-note">
          This is a student-built prototype, not an emergency service. Reports
          are not forwarded to municipal authorities.
        </p>
      </aside>
    </div>
  )
}
function distance(a: number, b: number, c: number, d: number) {
  const rad = Math.PI / 180
  const x =
    Math.sin(((c - a) * rad) / 2) ** 2 +
    Math.cos(a * rad) * Math.cos(c * rad) * Math.sin(((d - b) * rad) / 2) ** 2
  return 12742000 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
}
function MyReports({ onSelect }: { onSelect: (r: Report) => void }) {
  const [rows, setRows] = useState<Report[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState('')
  useEffect(() => {
    api('reports?mine=1')
      .then(setRows)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])
  return (
    <>
      {error && <ErrorBox message={error} />}
      <div className="report-grid">
        {loading ? (
          <Skeletons />
        ) : (
          rows.map((r) => (
            <ReportCard key={r.id} report={r} onClick={() => onSelect(r)} />
          ))
        )}
        {!loading && !error && !rows.length && (
          <div className="empty wide">
            <ClipboardList />
            <h3>You haven’t submitted a report yet.</h3>
            <p>
              Your submitted complaints and their latest updates appear here.
            </p>
          </div>
        )}
      </div>
    </>
  )
}
function ReportDetail({
  report: r,
  admin,
  onUpdate,
}: {
  report: Report
  admin: boolean
  onUpdate: (r: Report) => void
}) {
  const [status, setStatus] = useState(r.status),
    [note, setNote] = useState(r.note),
    [after, setAfter] = useState<Blob | null>(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  return (
    <div className="detail">
      <img className="detail-photo" src={r.photoUrl} alt="Reported issue" />
      <span className={'badge ' + r.status.toLowerCase().replaceAll(' ', '-')}>
        {r.status}
      </span>
      <h2>{r.description}</h2>
      <p>
        <MapPin size={15} />
        {r.location}
      </p>
      <div className="detail-meta">
        <span>{r.category}</span>
        <span>{new Date(r.createdAt).toLocaleString()}</span>
        <span>Priority: {r.priority}</span>
      </div>
      {r.id.startsWith('DEMO') ? (
        <p className="demo-note">
          This is a sample complaint with an illustrative photograph.
        </p>
      ) : (
        <p className="field-note">
          Complaint saved. Keep the complaint ID above for your records.
        </p>
      )}
      <IssueMap position={[r.latitude, r.longitude]} />
      <div className="status-track">
        {statuses.slice(0, 4).map((s, i) => (
          <span
            key={s}
            className={
              statuses.indexOf(r.status) >= i && r.status !== 'Rejected'
                ? 'done'
                : ''
            }
          >
            <CheckCircle2 size={16} />
            {s}
          </span>
        ))}
      </div>
      {r.note && (
        <div className="admin-note">
          <strong>
            {r.status === 'Rejected'
              ? 'Rejection reason'
              : 'Administrator update'}
          </strong>
          <p>{r.note}</p>
        </div>
      )}
      {r.afterPhotoUrl && (
        <>
          <h3>Resolution photo</h3>
          <img
            className="detail-photo"
            src={r.afterPhotoUrl}
            alt="Issue after resolution"
          />
        </>
      )}
      {admin && (
        <form
          className="form-stack admin-form"
          onSubmit={async (e) => {
            e.preventDefault()
            setBusy(true)
            setError('')
            try {
              const afterPhotoUrl = after
                ? await uploadPhoto(after)
                : r.afterPhotoUrl
              const updated = await api('reports/' + encodeURIComponent(r.id), {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status, note, afterPhotoUrl }),
              })
              onUpdate(updated)
            } catch (err) {
              setError((err as Error).message)
            } finally {
              setBusy(false)
            }
          }}
        >
          <h3>Update this complaint</h3>
          <label>
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            {status === 'Rejected'
              ? 'Rejection reason (required)'
              : 'Administrative note'}
            <textarea
              maxLength={2000}
              required={status === 'Rejected'}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          {status === 'Resolved' && (
            <label>
              After-photo (required to resolve)
              <input
                type="file"
                accept="image/*"
                required={!r.afterPhotoUrl}
                onChange={async (e) => {
                  try {
                    if (e.target.files?.[0])
                      setAfter(await preparePhoto(e.target.files[0]))
                  } catch (err) {
                    setError((err as Error).message)
                  }
                }}
              />
            </label>
          )}
          {error && <ErrorBox message={error} />}
          <button className="primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save update'}
            <Check size={16} />
          </button>
        </form>
      )}
    </div>
  )
}
