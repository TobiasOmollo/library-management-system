import { fetchApi } from './client';

export const getReadingList = () => fetchApi('/reading-list');

export const addReadingListBook = (bookId) =>
  fetchApi(`/reading-list/${bookId}`, { method: 'POST' });

export const removeReadingListBook = (bookId) =>
  fetchApi(`/reading-list/${bookId}`, { method: 'DELETE' });

export const clearReadingList = () =>
  fetchApi('/reading-list', { method: 'DELETE' });
