import { isRouteErrorResponse, useRouteError } from 'react-router';
import DetailsPanel from './DetailsPanel';

const CharacterError = () => {
  const error = useRouteError();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <DetailsPanel>
      <p>{isNotFound ? 'Character not found' : 'Something went wrong'}</p>
    </DetailsPanel>
  );
};

export default CharacterError;
