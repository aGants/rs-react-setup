import { useLoaderData } from 'react-router';
import { characterLoader } from '@/routers/loaders';
import DetailsPanel from './DetailsPanel';

const CharacterDetails = () => {
  const data = useLoaderData<typeof characterLoader>();
  return (
    <DetailsPanel>
      <img src={data.image} alt={data.name} height={300} width={300} />
      <h3>{data.name}</h3>
      <dl>
        <dt>Status</dt>
        <dd>{data.status}</dd>
        <dt>Gender</dt>
        <dd>{data.gender}</dd>
        <dt>Species</dt>
        <dd>{data.species}</dd>
      </dl>
    </DetailsPanel>
  );
};

export default CharacterDetails;
