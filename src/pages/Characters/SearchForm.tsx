import { Form } from 'react-router';
import { PATHS } from '@/routers/paths';

type SearchFormProps = {
  search: string;
};

const SearchForm = ({ search }: SearchFormProps) => {
  return (
    <search>
      <Form method="get" action={PATHS.characters} className="search-form">
        <label htmlFor="search">Search by name</label>
        <input key={search} id="search" name="search" type="search" defaultValue={search} />
        <input type="hidden" name="page" value="1" />
        <button type="submit">Search</button>
      </Form>
    </search>
  );
};

export default SearchForm;
