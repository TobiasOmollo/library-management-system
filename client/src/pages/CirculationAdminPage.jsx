import { useEffect, useState } from 'react';
import {
  getBorrowRequests, updateBorrowStatus, getBookings, updateBookingStatus,
} from '../api/circulation';
import { Button } from '../components/Button';
import './CirculationAdminPage.css';

export function CirculationAdminPage() {
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      const [requestData, bookingData] = await Promise.all([getBorrowRequests(), getBookings()]);
      setRequests(requestData || []);
      setBookings(bookingData || []);
    } catch (e) {
      setError(e.message || 'Could not load circulation records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  const changeBorrow = async (row, status) => {
    try {
      const dueDate = status === 'APPROVED' || status === 'BORROWED'
        ? new Date(Date.now() + 14 * 86400000).toISOString()
        : undefined;
      await updateBorrowStatus(row.id, status, dueDate);
      setMessage(`Borrow request #${row.id} updated to ${status}.`);
      await refresh();
    } catch (e) { setError(e.message || 'Unable to update request.'); }
  };

  const changeBooking = async (row, status) => {
    try {
      await updateBookingStatus(row.id, status);
      setMessage(`Booking #${row.id} updated to ${status}.`);
      await refresh();
    } catch (e) { setError(e.message || 'Unable to update booking.'); }
  };

  return (
    <div className="circulation-admin page-container">
      <header className="circulation-hero">
        <span className="user-role-badge">Librarian Workspace</span>
        <h1>Circulation & Space Management</h1>
        <p>Review borrowing requests, record returns, and manage study-space reservations.</p>
      </header>
      {message && <p className="circulation-notice" role="status">{message}</p>}
      {error && <p className="circulation-error" role="alert">{error}</p>}
      {loading ? <p>Loading records…</p> : <>
        <section className="circulation-card">
          <h2>Borrow Requests <span>{requests.length}</span></h2>
          {requests.length === 0 ? <p>No borrow requests found.</p> : requests.map((r) => (
            <article className="circulation-row" key={r.id}>
              <div>
                <strong>{r.bookTitle}</strong><small>{r.bookAuthor} · {r.user?.name || r.user?.email || `Patron ${r.userId}`}</small>
                <small>Requested {new Date(r.requestDate).toLocaleDateString()} · Status: {r.status} · Fine: {r.fineAmount}</small>
              </div>
              <div className="circulation-actions">
                {r.status === 'REQUESTED' && <>
                  <Button size="sm" onClick={() => changeBorrow(r, 'APPROVED')}>Approve</Button>
                  <Button size="sm" variant="secondary" onClick={() => changeBorrow(r, 'CANCELLED')}>Reject</Button>
                </>}
                {r.status === 'APPROVED' && <Button size="sm" onClick={() => changeBorrow(r, 'BORROWED')}>Mark borrowed</Button>}
                {(r.status === 'BORROWED' || r.status === 'OVERDUE') && <Button size="sm" onClick={() => changeBorrow(r, 'RETURNED')}>Mark returned</Button>}
              </div>
            </article>
          ))}
        </section>
        <section className="circulation-card">
          <h2>Space Bookings <span>{bookings.length}</span></h2>
          {bookings.length === 0 ? <p>No bookings found.</p> : bookings.map((b) => (
            <article className="circulation-row" key={b.id}>
              <div>
                <strong>{b.space?.name || `Space #${b.spaceId}`}</strong>
                <small>{b.user?.name || b.user?.email || `Patron ${b.userId}`}</small>
                <small>{new Date(b.date).toLocaleDateString()} · {b.startTime}–{b.endTime} · {b.status}</small>
                {b.purpose && <small>{b.purpose}</small>}
              </div>
              <div className="circulation-actions">
                {b.status === 'PENDING' && <>
                  <Button size="sm" onClick={() => changeBooking(b, 'CONFIRMED')}>Confirm</Button>
                  <Button size="sm" variant="secondary" onClick={() => changeBooking(b, 'REJECTED')}>Reject</Button>
                </>}
                {b.status === 'CONFIRMED' && <Button size="sm" variant="secondary" onClick={() => changeBooking(b, 'CANCELLED')}>Cancel</Button>}
              </div>
            </article>
          ))}
        </section>
      </>}
    </div>
  );
}
