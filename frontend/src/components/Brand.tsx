import { SectionLink } from './SectionLink';
import product from '../../../shared/config/product.json';
export function Brand() {
  return (
    <SectionLink
      section="home"
      className="brand"
      lang="en"
      aria-label={`${product.name} — ${product.tagline}`}
    >
      <img className="brand-mark" src={product.logo} alt="" width="104" height="104" />
      <span className="brand-type">
        <span className="brand-name">{product.name}</span>
        <span className="brand-tagline">{product.tagline}</span>
      </span>
    </SectionLink>
  );
}
