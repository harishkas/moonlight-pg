import React, { useState } from 'react'
import { X, HelpCircle, Send, AlertTriangle, CheckCircle } from 'lucide-react'

interface Props {
  onClose: () => void
  onSuccess: (message?: string) => void
  defaultRoom?: string
  defaultPhone?: string
}

export const QUERY_CATEGORIES = [
  'Maintenance (Plumbing / Electrical / AC)',
  'Food & Dining',
  'Wi-Fi & Internet',
  'Electricity & AC',
  'Housekeeping & Cleaning',
  'Room & Bed Issues',
  'Billing & Rent',
  'Other / General Request'
] as const

export default function ClientQueryModal({ onClose, onSuccess, defaultRoom = '', defaultPhone = '' }: Props) {
  const [category, setCategory] = useState<string>(QUERY_CATEGORIES[0])
  const [priority, setPriority] = useState<string>('Medium')
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [roomNumber, setRoomNumber] = useState(defaultRoom)
  const [contactPhone, setContactPhone] = useState(defaultPhone)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!subject.trim()) {
      setError('Please provide a query subject / title.')
      return
    }
    if (!description.trim()) {
      setError('Please describe your query or problem in detail.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const res = await fetch('/api/queries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          category,
          priority,
          subject: subject.trim(),
          description: description.trim(),
          room_number: roomNumber.trim() || null,
          contact_phone: contactPhone.trim() || null
        })
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.detail || `Failed to submit query (${res.status})`)
      }

      const created = await res.json()
      onSuccess(`Helpdesk Ticket ${created.query_code} registered! Management has been notified.`)
      onClose()
    } catch (err: any) {
      setError(err.message || 'Error submitting query. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop">
      <div className="modal" style={{ maxWidth: 640 }}>
        <div className="modal-header">
          <div className="flex-row gap-8 align-center">
            <HelpCircle size={20} className="text-primary" />
            <h3 style={{ margin: 0 }}>Raise Query / Helpdesk Request</h3>
          </div>
          <button className="icon-button" onClick={onClose} type="button">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body flex-col gap-16">
          <p className="muted" style={{ margin: 0, fontSize: 13 }}>
            Submit an issue, maintenance request, or query. Our property manager will receive an immediate notification to review and solve it.
          </p>

          {error && (
            <div className="alert alert-danger flex-row gap-8 align-center" style={{ padding: '8px 12px', fontSize: 13, borderRadius: 6, background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' }}>
              <AlertTriangle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="grid-2-col gap-12">
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Category *
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
              >
                {QUERY_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Priority *
              </label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
              >
                <option value="Low">Low (General Inquiry)</option>
                <option value="Medium">Medium (Normal Attention)</option>
                <option value="High">High (Needs Urgent Attention)</option>
                <option value="Urgent">Urgent (Emergency / Critical)</option>
              </select>
            </div>
          </div>

          <div className="grid-2-col gap-12">
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Room / Bed Number (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Room 204 / Bed B"
                value={roomNumber}
                onChange={e => setRoomNumber(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Contact Phone (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. 9876543210"
                value={contactPhone}
                onChange={e => setContactPhone(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              Query Subject / Headline *
            </label>
            <input
              type="text"
              placeholder="e.g. AC water leakage in room / Wi-Fi disconnected"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              required
              style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              Detailed Description *
            </label>
            <textarea
              rows={4}
              placeholder="Explain the problem or requirement clearly so that the team can resolve it quickly..."
              value={description}
              onChange={e => setDescription(e.target.value)}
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
              className="button button-primary flex-row gap-6 align-center"
              disabled={submitting}
            >
              <Send size={15} />
              <span>{submitting ? 'Submitting...' : 'Submit Query'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
