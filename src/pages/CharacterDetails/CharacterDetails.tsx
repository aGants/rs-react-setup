import { useLoaderData } from 'react-router';
import { characterLoader } from '@/routers/loaders';

const CharacterDetails = () => {
  const data = useLoaderData<typeof characterLoader>();
  return <section className="character-details">{data.name}</section>;
};

export default CharacterDetails;
