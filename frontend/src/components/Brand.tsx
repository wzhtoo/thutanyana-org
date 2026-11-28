import { Link } from 'react-router-dom';
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Thuta Nyana — Research & Consultancy Services">
      <img className="brand-mark" src="/media/brand/logo-mark.png" alt="" width="60" height="60" />
      <span className="brand-type">
        <span className="brand-name">Thuta Nyana</span>
        <span className="brand-tagline">Research &amp; Consultancy Services</span>
      </span>
    </Link>
  );
}
