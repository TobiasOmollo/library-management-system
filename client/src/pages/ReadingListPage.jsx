import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { BookCover } from '../components/BookCover';
import { Button } from '../components/Button';
import './ReadingListPage.css';

export function ReadingListPage() {
  const { items, loading, error, removeBook, clearList } = useReadingList();

  const handleRemove = async (bookId) => {
    try {
      await removeBook(bookId);
    } catch (err) {
      window.alert(err.message || 'Unable to remove this book.');
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Clear your entire reading list?')) return;
    try {
      await clearList();
    } catch (err) {
      window.alert(err.message || 'Unable to clear your reading list.');
    }
  };

  if (loading) {
    return <div className="reading-list-state" role="status">Loading your reading list…</div>;
  }

  return (
    <section className="reading-list-page">
      <header className="reading-list-heading">
        <div>
          <span className="reading-list-eyebrow">Your personal collection</span>
          <h1>My Reading List</h1>
          <p>Keep the books you want to revisit, read or borrow in one place.</p>
        </div>
        {items.length > 0 && (
          <Button variant="secondary" onClick={handleClear}>Clear list</Button>
        )}
      </header>

      {error && <p className="reading-list-error" role="alert">{error}</p>}

      {items.length === 0 ? (
        <div className="reading-list-empty">
          <span aria-hidden="true">📚</span>
          <h2>Your reading list is empty</h2>
          <p>Explore the catalog and add books you would like to read.</p>
          <Button to="/#collection" variant="primary">Explore the catalog</Button>
        </div>
      ) : (
        <>
          <p className="reading-list-count">{items.length} {items.length === 1 ? 'book' : 'books'} saved</p>
          <div className="reading-list-grid">
            {items.map((item) => {
              const book = item.book || item;
              const bookId = item.bookId || book.id;
              return (
                <article className="reading-list-card" key={bookId}>
                  <Link to={`/books/${bookId}`} className="reading-list-cover">
                    <BookCover book={book} />
                  </Link>
                  <div className="reading-list-card-content">
                    <span className="reading-list-genre">{book.genre?.name || 'MMU Collection'}</span>
                    <h2><Link to={`/books/${bookId}`}>{book.title}</Link></h2>
                    <p>by {book.author}</p>
                    <div className="reading-list-actions">
                      <Button to={`/books/${bookId}`} variant="primary" size="sm">View book</Button>
                      <Button variant="ghost" size="sm" onClick={() => handleRemove(bookId)}>Remove</Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
