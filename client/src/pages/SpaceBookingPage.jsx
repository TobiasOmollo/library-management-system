import { useState } from 'react';
import { Button } from '../components/Button';
import './SpaceBookingPage.css';

const initialForm = { space: '', date: '', startTime: '', endTime: '', attendees: '1', purpose: '' };

export function SpaceBookingPage() {
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSubmitted(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    // UI is intentionally ready for the future booking endpoint; no booking is created yet.
    setSubmitted(true);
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
          <strong>Booking preview</strong>
          <p>This form interface is prepared. It is not connected to a booking service yet, so submitting it will not reserve a room.</p>
        </div>
        <label>
          Study space
          <select name="space" value={form.space} onChange={update} required>
            <option value="">Choose a space</option>
            <option value="individual-study">Individual study desk</option>
            <option value="group-study">Group study room</option>
            <option value="discussion-room">Discussion room</option>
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
        <Button type="submit" variant="primary" size="lg">Preview booking request</Button>
        {submitted && <p className="space-booking-feedback" role="status">Your form details are valid. Backend booking integration is the next step; no reservation has been made.</p>}
      </form>
    </section>
  );
}
