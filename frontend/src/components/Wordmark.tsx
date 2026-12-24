import { Link } from 'react-router-dom';

export function Wordmark() {
  return (
    <Link to="/" className="wordmark" aria-label="سِجِلّ — الصفحة الرئيسية">
      سِجِلّ
      <span className="wordmark__rule" aria-hidden="true" />
    </Link>
  );
}
