import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import { useAuth } from './useAuth';
import {
  addReadingListBook,
  clearReadingList,
  getReadingList,
  removeReadingListBook,
} from '../api/readingList';

const ReadingListContext = createContext(null);

// Guest lists live in the browser. Once a PATRON signs in, the API/database
// becomes the source of truth and the guest list is merged into that account.
const GUEST_READING_LIST_KEY = 'mmu_library_guest_reading_list';

function readGuestReadingList() {
  if (typeof window === 'undefined') return [];

  try {
    const stored = window.localStorage.getItem(GUEST_READING_LIST_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item) => item && (item.bookId || item.book?.id || item.id))
      .map((item) => {
        const book = item.book || item;
        const bookId = item.bookId || book.id;
        return { ...item, bookId, book };
      });
  } catch {
    // A malformed or unavailable localStorage value should not break the app.
    return [];
  }
}

function saveGuestReadingList(items) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_READING_LIST_KEY, JSON.stringify(items));
  } catch {
    // The in-memory list remains usable if browser storage is unavailable.
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, loading: true, error: '' };

    case 'SET_ITEMS':
      return {
        ...state,
        items: Array.isArray(action.payload) ? action.payload : [],
        loading: false,
        error: '',
      };

    case 'ADD_BOOK': {
      const bookId = action.payload?.bookId || action.payload?.book?.id;
      if (!bookId) return state;
      const exists = state.items.some((item) => item.bookId === bookId);
      return {
        ...state,
        items: exists ? state.items : [...state.items, action.payload],
        loading: false,
      };
    }

    case 'REMOVE_BOOK':
      return {
        ...state,
        items: state.items.filter((item) => item.bookId !== action.payload),
      };

    case 'CLEAR_LIST':
      return { ...state, items: [] };

    case 'SET_ERROR':
      return { ...state, loading: false, error: action.payload };

    default:
      return state;
  }
}

const initialState = {
  items: [],
  loading: false,
  error: '',
};

export function ReadingListProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [state, dispatch] = useReducer(readingListReducer, initialState);

  // Load a guest's saved list, or merge it into the signed-in account.
  // The backend service uses an upsert, so repeating a merge is safe.
  useEffect(() => {
    if (authLoading) return undefined;

    let cancelled = false;

    const hydrateReadingList = async () => {
      if (!user) {
        dispatch({ type: 'SET_ITEMS', payload: readGuestReadingList() });
        return;
      }

      dispatch({ type: 'LOAD_START' });

      try {
        const guestItems = readGuestReadingList();
        const guestBookIds = [...new Set(guestItems.map((item) => item.bookId).filter(Boolean))];

        // Keep the guest copy until every merge operation and the final
        // backend refresh succeed. If anything fails, the guest data remains.
        if (guestBookIds.length > 0) {
          await Promise.all(guestBookIds.map((bookId) => addReadingListBook(bookId)));
        }

        const accountItems = await getReadingList();
        if (cancelled) return;

        dispatch({
          type: 'SET_ITEMS',
          payload: Array.isArray(accountItems) ? accountItems : [],
        });

        if (guestBookIds.length > 0 && typeof window !== 'undefined') {
          try {
            window.localStorage.removeItem(GUEST_READING_LIST_KEY);
          } catch {
            // The account list has been merged; a retained guest copy is harmless
            // because the backend add operation is idempotent.
          }
        }
      } catch (error) {
        if (!cancelled) {
          dispatch({
            type: 'SET_ERROR',
            payload: error.message || 'Unable to load or merge your reading list.',
          });
        }
      }
    };

    hydrateReadingList();

    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const addBook = useCallback(async (book) => {
    if (!book?.id) throw new Error('A valid book is required.');

    if (!user) {
      const guestItems = state.items;
      const nextItems = guestItems.some((item) => item.bookId === book.id)
        ? guestItems
        : [...guestItems, { bookId: book.id, book }];

      saveGuestReadingList(nextItems);
      dispatch({
        type: 'ADD_BOOK',
        payload: { bookId: book.id, book },
      });
      return;
    }

    const savedItem = await addReadingListBook(book.id);
    dispatch({ type: 'ADD_BOOK', payload: savedItem });
  }, [user, state.items]);

  const removeBook = useCallback(async (bookId) => {
    if (user) {
      await removeReadingListBook(bookId);
    } else {
      const nextItems = state.items.filter((item) => item.bookId !== bookId);
      saveGuestReadingList(nextItems);
    }

    dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  }, [user, state.items]);

  const clearList = useCallback(async () => {
    if (user) {
      await clearReadingList();
    } else {
      saveGuestReadingList([]);
    }

    dispatch({ type: 'CLEAR_LIST' });
  }, [user]);

  const value = useMemo(() => ({
    items: state.items,
    count: state.items.length,
    loading: authLoading || state.loading,
    error: state.error,
    addBook,
    removeBook,
    clearList,
    isInList: (bookId) => state.items.some((item) => item.bookId === bookId),
  }), [state, authLoading, addBook, removeBook, clearList]);

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return context;
}
