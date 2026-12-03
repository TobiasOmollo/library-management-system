import { useState } from 'react';
import { Button } from '../components/Button';\nimport { createSpaceBooking, getSpaces } from '../api/circulation';\nimport { useEffect } from 'react';
import './SpaceBookingPage.css';

const initialForm = { space: '', date: '', startTime: '', endTime: '', attendees: '1', purpose: '' };

export function SpaceBookingPage() {
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);\n  const [spaces, setSpaces] = useState([]);\n  const [error, setError] = useState('');\n  const [sending, setSending] = useState(false);\n\n  useEffect(() => { getSpaces().then(setSpaces).catch((e) => setError(e.message || 'Could not load study spaces.')); }, []);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSubmitted(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSending(true);
    setSubmitted(false);
    setError('');
    try {
      await createSpaceBooking({
        spaceId: Number(form.space),
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        purpose: `${form.purpose} (attendees: ${form.attendees})`,
      });
      setSubmitted(true);
    } catch (e) {
      setError(e.message || 'Booking request failed. Check for a time conflict.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="space-booking-page">
      <div className="space-booking-intro">
        <span>MMU Library facilities</span>
        <h1>Book a Study Space</h1>
        <p>Request a quiet space for individual study, group work or academic collaboration.</p>
      </div>
      <form className="space-booking-form" onSubmit={handleSubmit}>
        <div className="space-booking-notice">
          <strong>Booking request</strong>
          <p>Your request is sent to the library system and awaits librarian confirmation.</p>
        </div>
        {error && <p role="alert" className="space-booking-feedback">{error}</p>}
        <label>
          Study space
          <select name="space" value={form.space} onChange={update} required>
            <option value="">Choose a space</option>
            {spaces.map((space) => <option key={space.id} value={space.id}>{space.name} · capacity {space.capacity}</option>)}
          </select>
        </label>
        <div className="space-booking-row">
          <label>Date<input type="date" name="date" value={form.date} onChange={update} min={new Date().toISOString().slice(0, 10)} required /></label>
          <label>Number of people<input type="number" name="attendees" min="1" max="20" value={form.attendees} onChange={update} required /></label>
        </div>
        <div className="space-booking-row">
          <label>Start time<input type="time" name="startTime" value={form.startTime} onChange={update} required /></label>
          <label>End time<input type="time" name="endTime" value={form.endTime} onChange={update} required /></label>
        </div>
        <label>
          Purpose of booking
          <textarea name="purpose" rows="4" value={form.purpose} onChange={update} placeholder="Briefly describe how you plan to use the space." required />
        </label>
        <Button type="submit" variant="primary" size="lg" disabled={sending || spaces.length === 0}>{sending ? 'Sending request…' : 'Submit booking request'}</Button>
        {spaces.length === 0 && <p>No active spaces are configured yet. Ask a librarian to add spaces.</p>}
        {submitted && <p className="space-booking-feedback" role="status">Booking request submitted successfully. It is pending librarian approval.</p>}
      </form>
    </section>
  );
}
