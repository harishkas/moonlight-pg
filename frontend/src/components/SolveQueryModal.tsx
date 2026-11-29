import React, { useState } from 'react'
import { X, CheckCircle2, AlertTriangle } from 'lucide-react'
import { ClientQuery } from '../types'

interface Props {
  query: ClientQuery
  onClose: () => void
  onSuccess: (message?: string) => void
}

export default function SolveQueryModal({ query, onClose, onSuccess }: Props) {
  const [resolutionNotes, setResolutionNotes] = useState('')
  const [status, setStatus] = useState<'Solved' | 'Closed'>('Solved')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!resolutionNotes.trim()) {
      setError('Please provide resolution notes describing how the query was resolved.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const res = await fetch(`/api/queries/${query.id}/solve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          status,
          resolution_notes: resolutionNotes.trim()
        })
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.detail || `Failed to update query status (${res.status})`)
      }

      onSuccess(`Query ${query.query_code} marked as ${status} successfully!`)
      onClose()
    } catch (err: any) {
      setError(err.message || 'Error updating query.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop">
      <div className="modal" style={{ maxWidth: 540 }}>
        <div className="modal-header">
          <div className="flex-row gap-8 align-center">
            <CheckCircle2 size={20} className="text-emerald-500" style={{ color: '#10b981' }} />
            <h3 style={{ margin: 0 }}>Resolve Query · {query.query_code}</h3>
          </div>
          <button className="icon-button" onClick={onClose} type="button">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body flex-col gap-16">
          <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}>
            <div><strong>Subject:</strong> {query.subject}</div>
            <div style={{ marginTop: 4 }}><strong>Category:</strong> {query.category} | <strong>Priority:</strong> {query.priority}</div>
            <div style={{ marginTop: 4 }}><strong>Raised by:</strong> {query.tenant_name} ({query.client_username}) {query.room_number ? `· Room ${query.room_number}` : ''}</div>
            <div style={{ marginTop: 8, color: '#475569' }}>{query.description}</div>
          </div>

          {error && (
            <div className="alert alert-danger flex-row gap-8 align-center" style={{ padding: '8px 12px', fontSize: 13, borderRadius: 6, background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' }}>
              <AlertTriangle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              Status Update
            </label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value as any)}
              style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
            >
              <option value="Solved">Solved (Issue Fixed & Verified)</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              Resolution Notes / Actions Taken *
            </label>
            <textarea
              rows={4}
              placeholder="e.g. Electrician visited Room 101, repaired the loose switch wiring, and verified safety."
              value={resolutionNotes}
              onChange={e => setResolutionNotes(e.target.value)}
              required
              style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1', resize: 'vertical' }}
            />
          </div>

          <div className="modal-footer flex-row justify-end gap-12" style={{ marginTop: 8 }}>
            <button
              type="button"
              className="button button-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="button button-primary"
              style={{ background: '#10b981', borderColor: '#10b981', color: '#ffffff' }}
              disabled={submitting}
            >
              {submitting ? 'Updating...' : 'Confirm Resolution'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
