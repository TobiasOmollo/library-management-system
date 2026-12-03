import { fetchApi } from './client';

export const createBorrowRequest = (payload) =>
  fetchApi('/borrow-requests', { method: 'POST', body: JSON.stringify(payload) });
export const getMyBorrowRequests = () => fetchApi('/borrow-requests/mine');

export const createSpaceBooking = (payload) =>
  fetchApi('/bookings', { method: 'POST', body: JSON.stringify(payload) });
export const getSpaces = () => fetchApi('/bookings/spaces');
export const getMyBookings = () => fetchApi('/bookings/mine');

export const getBorrowRequests = () => fetchApi('/borrow-requests');
export const updateBorrowStatus = (id, status, dueDate) =>
  fetchApi(`/borrow-requests/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, dueDate }),
  });

export const getBookings = () => fetchApi('/bookings');
export const updateBookingStatus = (id, status) =>
  fetchApi(`/bookings/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
