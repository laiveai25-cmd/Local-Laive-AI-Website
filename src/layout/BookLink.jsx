/* Anything that says "Book a demo". It is a real link to the booking page, so it works the moment
   the page shows and with scripts switched off; once the page is awake it opens the booking window. */
import { createContext, useContext } from 'react';
import { Button } from '../components/Button.jsx';
import { BOOKING } from '../content/site.js';

const Open = createContext(null);
export const OpenBooking = Open.Provider;

export function useBookLink() {
  const open = useContext(Open);
  return {
    href: BOOKING.url,
    'aria-haspopup': 'dialog',
    draggable: false,
    onClick: (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;      // "open in a new tab" still does
      e.preventDefault();
      open();
    },
  };
}

/** A booking button in the site's button style. */
export const BookButton = ({ children = BOOKING.label, ...rest }) => <Button as="a" {...useBookLink()} {...rest}>{children}</Button>;
