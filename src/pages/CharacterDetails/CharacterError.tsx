import { isRouteErrorResponse, useRouteError } from 'react-router';

const CharacterError = () => {
  const error = useRouteError();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <section className="character-details">
      {isNotFound ? 'Character not found' : 'Something went wrong'}
    </section>
  );
};

export default CharacterError;
