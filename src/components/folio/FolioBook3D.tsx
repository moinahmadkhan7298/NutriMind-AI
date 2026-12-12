import React from 'react';
import { FolioBook, getBookCoverUrl } from '../../data/folioBooks';

interface FolioBook3DProps {
  book: FolioBook;
  index: number;
  isFocused: boolean;
  isDragging: boolean;
  setBookRef: (index: number, el: HTMLDivElement | null) => void;
  setShadowRef: (index: number, el: HTMLDivElement | null) => void;
  onBookPointerDown: (index: number, e: React.PointerEvent<HTMLDivElement>) => void;
  onBookPointerEnter: (index: number) => void;
  onBookPointerLeave: () => void;
  onBookActivate: (index: number) => void;
}

export const FolioBook3D: React.FC<FolioBook3DProps> = React.memo(
  ({
    book,
    index,
    isFocused,
    isDragging,
    setBookRef,
    setShadowRef,
    onBookPointerDown,
    onBookPointerEnter,
    onBookPointerLeave,
    onBookActivate,
  }) => {
    const coverSrc = getBookCoverUrl(book.id, 900);

    return (
      <>
        <div
          ref={(el) => setShadowRef(index, el)}
          className="folio-shadow"
          aria-hidden="true"
        />
        <div
          ref={(el) => setBookRef(index, el)}
          className={`folio-book${isFocused ? ' is-focused' : ''}${
            isDragging ? ' is-dragging' : ''
          }`}
          data-book-index={index}
          onPointerDown={(e) => onBookPointerDown(index, e)}
          onPointerEnter={() => onBookPointerEnter(index)}
          onPointerLeave={() => onBookPointerLeave()}
          role="button"
          tabIndex={0}
          aria-label={`${book.title} by ${book.author}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onBookActivate(index);
            }
          }}
        >
          <div className="b3d">
            {/* Back cover */}
            <div
              className="face back"
              style={{ backgroundColor: book.spine }}
            />

            {/* Spine */}
            <div
              className="face spine"
              style={{ backgroundColor: book.spine }}
            />

            {/* Page block edges */}
            <div className="face fore-edge" />
            <div className="face edge-top" />
            <div className="face edge-bottom" />

            {/* First page inside the book */}
            <div className="face page1">
              <div className="page1-top">
                <div className="page1-cat">{book.category}</div>
                <div className="page1-title">{book.title}</div>
                <div className="page1-note">{book.note}</div>
              </div>
              <div className="page1-foot">
                <span>{book.author}</span>
                <span>{book.year}</span>
              </div>
            </div>

            {/* Front cover + inner endpaper */}
            <div className="face front">
              <div className="cv" style={{ backgroundColor: book.cover }}>
                <img
                  src={coverSrc}
                  alt={`${book.title} cover`}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
              </div>
              <div
                className="inside"
                style={{ backgroundColor: book.endpaper }}
              />
            </div>
          </div>
        </div>
      </>
    );
  }
);

FolioBook3D.displayName = 'FolioBook3D';
