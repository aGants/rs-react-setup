import { useState, type FC } from 'react';

const BuggyButton: FC = () => {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) throw new Error('Test error from BuggyButton');

  return (
    <button className="buggy-button" type="button" onClick={() => setShouldThrow(true)}>
      Show error
    </button>
  );
};

export default BuggyButton;
