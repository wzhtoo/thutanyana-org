import { Link } from 'react-router-dom';
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Thuta Nyana home">
      <img
        src="/media/brand/logo.png"
        alt="Thuta Nyana — Research & Consultancy Services"
        width="250"
        height="51"
      />
    </Link>
  );
}
