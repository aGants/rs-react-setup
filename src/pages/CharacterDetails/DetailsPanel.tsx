import type { ReactNode } from 'react';

const DetailsPanel = ({ children }: { children: ReactNode }) => {
  return (
    <section className="characters-browser__details" aria-label="Character details">
      {children}
    </section>
  );
};

export default DetailsPanel;
