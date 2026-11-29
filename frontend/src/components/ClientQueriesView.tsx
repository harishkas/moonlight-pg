import React, { useState, useEffect } from 'react'
import {
  LifeBuoy,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  MessageSquare,
  User,
  Home,
  CheckCircle,
  ShieldCheck
} from 'lucide-react'
import { ClientQuery, User as AuthUser } from '../types'
import ClientQueryModal from './ClientQueryModal'
import SolveQueryModal from './SolveQueryModal'

interface Props {
  user: AuthUser
  onToast: (msg: string) => void
}

export default function ClientQueriesView({ user, onToast }: Props) {
  const [queries, setQueries] = useState<ClientQuery[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')

  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [solveModalQuery, setSolveModalQuery] = useState<ClientQuery | null>(null)

  const isClient = user.role.toLowerCase() === 'client'
  const canSolve = ['master', 'admin', 'subadmin'].includes(user.role.toLowerCase())

  async function loadQueries() {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (statusFilter !== 'All') params.set('status', statusFilter)
      if (categoryFilter !== 'All') params.set('category', categoryFilter)
      if (search.trim()) params.set('search', search.trim())

      const res = await fetch(`/api/queries?${params.toString()}`, { credentials: 'include' })
      if (!res.ok) throw new Error(`Failed to load queries (${res.status})`)
      const data = await res.json()
      setQueries(data)
    } catch (err: any) {
      setError(err.message || 'Error fetching queries.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadQueries()
  }, [statusFilter, categoryFilter])

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    loadQueries()
  }

  const openCount = queries.filter(q => q.status === 'Open' || q.status === 'In Progress').length
  const solvedCount = queries.filter(q => q.status === 'Solved' || q.status === 'Closed').length
  const urgentCount = queries.filter(q => q.priority === 'Urgent' || q.priority === 'High').length

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case 'Urgent':
        return <span style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #f87171', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 700 }}>🚨 Urgent</span>
      case 'High':
        return <span style={{ background: '#ffedd5', color: '#c2410c', border: '1px solid #fb923c', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600 }}>High</span>
      case 'Medium':
        return <span style={{ background: '#e0f2fe', color: '#0369a1', border: '1px solid #7dd3fc', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600 }}>Medium</span>
      default:
        return <span style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 500 }}>Low</span>
    }
  }

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'Solved':
        return <span style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #86efac', padding: '3px 9px', borderRadius: 6, fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}><CheckCircle size={12} /> Solved</span>
      case 'In Progress':
        return <span style={{ background: '#e0f2fe', color: '#0284c7', border: '1px solid #7dd3fc', padding: '3px 9px', borderRadius: 6, fontSize: 11, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}><Clock size={12} /> In Progress</span>
      case 'Closed':
        return <span style={{ background: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1', padding: '3px 9px', borderRadius: 6, fontSize: 11, fontWeight: 600 }}>Closed</span>
      default:
        return <span style={{ background: '#fef3c7', color: '#b45309', border: '1px solid #fcd34d', padding: '3px 9px', borderRadius: 6, fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}><Clock size={12} /> Open</span>
    }
  }

  return (
    <div className="view-container flex-col gap-20">
      {/* Top Banner / Actions */}
      <div className="flex-row justify-between align-center wrap gap-12" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 16 }}>
        <div>
          <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <LifeBuoy className="text-primary" size={24} />
            <span>Client Helpdesk & Queries</span>
          </h2>
          <p className="muted" style={{ margin: '4px 0 0 0', fontSize: 13 }}>
            {isClient
              ? 'Submit your issues, requests, or questions. Property management is notified instantly.'
              : 'Real-time client queries, maintenance tickets, and service requests with quick resolution tracking.'}
          </p>
        </div>

        <div className="flex-row gap-8 align-center">
          <button
            type="button"
            className="button button-secondary flex-row gap-6 align-center"
            onClick={loadQueries}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            className="button button-primary flex-row gap-6 align-center"
            onClick={() => setCreateModalOpen(true)}
            style={{ background: '#2563eb', color: '#ffffff' }}
          >
            <Plus size={16} />
            <span>{isClient ? 'Raise New Query' : 'Create Query Ticket'}</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid-3-col gap-16">
        <div className="card stat-card" style={{ padding: '16px 20px', borderLeft: '4px solid #f59e0b' }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>OPEN & PENDING TICKETS</div>
          <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4, color: '#b45309' }}>{openCount}</div>
          <small className="muted" style={{ fontSize: 11 }}>Awaiting management action</small>
        </div>

        <div className="card stat-card" style={{ padding: '16px 20px', borderLeft: '4px solid #10b981' }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>RESOLVED & SOLVED TICKETS</div>
          <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4, color: '#15803d' }}>{solvedCount}</div>
          <small className="muted" style={{ fontSize: 11 }}>Successfully completed</small>
        </div>

        <div className="card stat-card" style={{ padding: '16px 20px', borderLeft: '4px solid #ef4444' }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>HIGH / URGENT PRIORITY</div>
          <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4, color: '#b91c1c' }}>{urgentCount}</div>
          <small className="muted" style={{ fontSize: 11 }}>Needs rapid resolution</small>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card flex-row justify-between align-center wrap gap-12" style={{ padding: 12, background: '#f8fafc' }}>
        <form onSubmit={handleSearchSubmit} className="flex-row gap-8 align-center" style={{ flex: 1, minWidth: 260 }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: 10, color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="Search by ticket code, subject, resident, or room..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', padding: '7px 10px 7px 32px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>
          <button type="submit" className="button button-secondary" style={{ padding: '7px 14px' }}>
            Filter
          </button>
        </form>

        <div className="flex-row gap-8 align-center">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Solved">Solved</option>
          </select>

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
          >
            <option value="All">All Categories</option>
            <option value="Maintenance (Plumbing / Electrical / AC)">Maintenance</option>
            <option value="Food & Dining">Food & Dining</option>
            <option value="Wi-Fi & Internet">Wi-Fi & Internet</option>
            <option value="Electricity & AC">Electricity & AC</option>
            <option value="Housekeeping & Cleaning">Cleaning</option>
            <option value="Billing & Rent">Billing & Rent</option>
            <option value="Other / General Request">Other</option>
          </select>
        </div>
      </div>

      {/* Query Tickets List */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }} className="muted">
            <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 8px auto' }} />
            <div>Loading helpdesk queries...</div>
          </div>
        ) : error ? (
          <div style={{ padding: 30, textAlign: 'center', color: '#b91c1c' }}>
            <AlertTriangle size={24} style={{ margin: '0 auto 8px auto' }} />
            <div>{error}</div>
          </div>
        ) : queries.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center' }} className="muted">
            <LifeBuoy size={36} style={{ margin: '0 auto 12px auto', color: '#94a3b8' }} />
            <h4 style={{ margin: '0 0 6px 0' }}>No Queries Found</h4>
            <p style={{ margin: 0, fontSize: 13 }}>
              {isClient
                ? "You haven't submitted any queries yet. Click 'Raise New Query' above if you need help."
                : 'All clear! No client tickets match the current filter.'}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                  <th style={{ padding: '10px 14px' }}>Ticket Code</th>
                  <th style={{ padding: '10px 14px' }}>Category & Subject</th>
                  <th style={{ padding: '10px 14px' }}>Resident & Room</th>
                  <th style={{ padding: '10px 14px' }}>Priority</th>
                  <th style={{ padding: '10px 14px' }}>Status</th>
                  <th style={{ padding: '10px 14px' }}>Date Raised</th>
                  <th style={{ padding: '10px 14px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {queries.map(q => {
                  const isSolved = q.status === 'Solved'
                  return (
                    <React.Fragment key={q.id}>
                      <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 14px', fontWeight: 600, fontFamily: 'monospace', color: '#334155' }}>
                          {q.query_code}
                        </td>

                        <td style={{ padding: '12px 14px' }}>
                          <div style={{ fontWeight: 600, color: '#0f172a' }}>{q.subject}</div>
                          <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{q.category}</div>
                          <div style={{ fontSize: 12, color: '#334155', marginTop: 4, whiteSpace: 'pre-line' }}>{q.description}</div>
                        </td>

                        <td style={{ padding: '12px 14px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
                            <User size={13} className="text-muted" />
                            <span>{q.tenant_name}</span>
                          </div>
                          {q.room_number && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#64748b', marginTop: 2 }}>
                              <Home size={11} />
                              <span>Room {q.room_number}</span>
                            </div>
                          )}
                          {q.contact_phone && (
                            <div style={{ fontSize: 11, color: '#64748b' }}>Ph: {q.contact_phone}</div>
                          )}
                        </td>

                        <td style={{ padding: '12px 14px' }}>
                          {getPriorityBadge(q.priority)}
                        </td>

                        <td style={{ padding: '12px 14px' }}>
                          {getStatusBadge(q.status)}
                        </td>

                        <td style={{ padding: '12px 14px', color: '#64748b', fontSize: 12 }}>
                          {new Date(q.created_at).toLocaleDateString()} {new Date(q.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>

                        <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                          {canSolve && !isSolved && (
                            <button
                              type="button"
                              className="button button-sm button-primary"
                              onClick={() => setSolveModalQuery(q)}
                              style={{ background: '#10b981', borderColor: '#10b981', color: '#ffffff', fontSize: 12, padding: '4px 10px', borderRadius: 4 }}
                            >
                              Solve Query
                            </button>
                          )}
                          {isSolved && (
                            <span style={{ fontSize: 11, color: '#16a34a', fontWeight: 600 }}>
                              ✓ Resolved
                            </span>
                          )}
                        </td>
                      </tr>

                      {/* Display Resolution Note Banner if solved */}
                      {isSolved && q.resolution_notes && (
                        <tr style={{ background: '#f0fdf4', borderBottom: '1px solid #bbf7d0' }}>
                          <td colSpan={7} style={{ padding: '8px 16px', fontSize: 12, color: '#166534' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                              <CheckCircle2 size={14} style={{ color: '#16a34a' }} />
                              <span>Resolution by {q.solved_by || 'Management'}:</span>
                            </div>
                            <div style={{ marginTop: 2, marginLeft: 20 }}>{q.resolution_notes}</div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Query Modal */}
      {createModalOpen && (
        <ClientQueryModal
          onClose={() => setCreateModalOpen(false)}
          onSuccess={(msg) => {
            onToast(msg || 'Query submitted successfully!')
            loadQueries()
          }}
        />
      )}

      {/* Solve Query Modal */}
      {solveModalQuery && (
        <SolveQueryModal
          query={solveModalQuery}
          onClose={() => setSolveModalQuery(null)}
          onSuccess={(msg) => {
            onToast(msg || 'Query updated successfully!')
            loadQueries()
          }}
        />
      )}
    </div>
  )
}
