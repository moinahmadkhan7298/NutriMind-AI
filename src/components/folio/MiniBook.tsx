import React, { useEffect, useState } from 'react';
import { FOLIO_BOOKS, getBookCoverUrl } from '../../data/folioBooks';

interface MiniBookProps {
  onShuffle: () => void;
}

export const MiniBook: React.FC<MiniBookProps> = ({ onShuffle }) => {
  const [flipCount, setFlipCount] = useState(0);
  const [frontIdx, setFrontIdx] = useState(0);
  const [backIdx, setBackIdx] = useState(1);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setFlipCount((prev) => {
        const next = prev + 1;
        const upcomingIdx = (next + 1) % FOLIO_BOOKS.length;
        // Prepare the newly hidden face right after the flip completes
        window.setTimeout(() => {
          if (next % 2 === 1) {
            setFrontIdx(upcomingIdx);
          } else {
            setBackIdx(upcomingIdx);
          }
        }, 700);
        return next;
      });
    }, 2600);

    return () => window.clearInterval(interval);
  }, []);

  const frontBook = FOLIO_BOOKS[frontIdx];
  const backBook = FOLIO_BOOKS[backIdx];

  return (
    <span
      className="folio-mini-wrap"
      onClick={(e) => {
        e.stopPropagation();
        onShuffle();
      }}
      title="Shuffle shelf"
      role="button"
      tabIndex={0}
      aria-label="Shuffle book orbit"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onShuffle();
        }
      }}
    >
      <span className="folio-mini-book">
        <span
          className="folio-mini-flipper"
          style={{ transform: `rotateY(${flipCount * 180}deg)` }}
        >
          <span
            className="folio-mini-face"
            style={{ backgroundColor: frontBook.cover }}
          >
            <img
              src={getBookCoverUrl(frontBook.id, 160)}
              alt=""
              draggable={false}
            />
          </span>
          <span
            className="folio-mini-face is-back"
            style={{ backgroundColor: backBook.cover }}
          >
            <img
              src={getBookCoverUrl(backBook.id, 160)}
              alt=""
              draggable={false}
            />
          </span>
        </span>
      </span>
    </span>
  );
};
