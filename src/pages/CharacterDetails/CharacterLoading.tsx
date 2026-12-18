import DetailsPanel from './DetailsPanel';

const CharacterLoading = () => {
  return (
    <DetailsPanel>
      <output className="skeleton-wrapper">
        <span className="visually-hidden">Loading…</span>
        <div aria-hidden="true" className="skeleton skeleton--image" />
        <div aria-hidden="true" className="skeleton skeleton--title" />
        <div aria-hidden="true" className="skeleton skeleton--line" />
        <div aria-hidden="true" className="skeleton skeleton--line" />
        <div aria-hidden="true" className="skeleton skeleton--line" />
      </output>
    </DetailsPanel>
  );
};

export default CharacterLoading;
