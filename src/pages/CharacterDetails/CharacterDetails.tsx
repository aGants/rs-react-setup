import { useLoaderData } from 'react-router';
import { characterLoader } from '@/routers/loaders';
import DetailsPanel from './DetailsPanel';

const CharacterDetails = () => {
  const data = useLoaderData<typeof characterLoader>();
  return <DetailsPanel>{data.name}</DetailsPanel>;
};

export default CharacterDetails;
