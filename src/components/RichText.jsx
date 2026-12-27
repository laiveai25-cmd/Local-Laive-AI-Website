/** A line of copy from src/content. *Words between stars* get the gold gradient, and words with a
    hyphen in them (AI-Native) never break across two lines. */
export function RichText({ children }) {
  return children.split(/(\*[^*]+\*)/).filter(Boolean).map((part, i) => (part[0] === '*'
    ? <span key={i} className="text-gradient-gold">{part.slice(1, -1)}</span>
    : part));
}

export const KeepWhole = ({ children }) => children.split(/(\S+-\S+)/).map((part, i) => (i % 2
  ? <span key={i} className="nobreak">{part}</span>
  : part));
