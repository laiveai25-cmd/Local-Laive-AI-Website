import { Fragment } from 'react';
import { CONTACT } from '../content/site.js';

/** The company's numbers on one line, each with its own link to dial. */
export const PhoneNumbers = () => (
  <span className="tels">
    {CONTACT.phones.map(([shown, dial], i) => (
      <Fragment key={dial}>{i > 0 && <span className="tel-sep"> | </span>}<a href={`tel:${dial}`}>{shown}</a></Fragment>
    ))}
  </span>
);
