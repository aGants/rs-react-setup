import { PATHS } from '@/routers/paths';
import { type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';

const DetailsPanel = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const closeTo = { pathname: PATHS.characters, search: location.search };

  return (
    <section className="characters-browser__details" aria-label="Character details">
      <Link to={closeTo} className="characters-browser__close" aria-label="Close details">
        ✕
      </Link>
      {children}
    </section>
  );
};

export default DetailsPanel;
