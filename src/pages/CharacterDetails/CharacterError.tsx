import { isRouteErrorResponse, useRouteError } from 'react-router';
import DetailsPanel from './DetailsPanel';

const CharacterError = () => {
  const error = useRouteError();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  return <DetailsPanel>{isNotFound ? 'Character not found' : 'Something went wrong'}</DetailsPanel>;
};

export default CharacterError;
