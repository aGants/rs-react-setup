import { DEFAULT_CHARACTERS_URL } from '@/routers/paths';
import { Link } from 'react-router';

const NotFound = () => {
  return (
    <>
      <h2>Page not found</h2>
      <p>There is no page at this address.</p>
      <Link className="button" to={DEFAULT_CHARACTERS_URL}>
        Back to characters
      </Link>
    </>
  );
};

export default NotFound;
