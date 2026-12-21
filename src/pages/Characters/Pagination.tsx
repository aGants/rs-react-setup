import { Link, useLocation } from 'react-router';

type PaginationProps = {
  page: number;
  totalPages: number;
};

const Pagination = ({ page, totalPages }: PaginationProps) => {
  const location = useLocation();

  const pageTo = (target: number) => {
    const params = new URLSearchParams(location.search);
    params.set('page', String(target));
    return { pathname: location.pathname, search: `?${params.toString()}` };
  };

  if (totalPages === 0) return null;

  return (
    <nav aria-label="Pagination" className="pagination">
      {page > 1 ? <Link to={pageTo(page - 1)}>Previous</Link> : <span>Previous</span>}
      <span>
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? <Link to={pageTo(page + 1)}>Next</Link> : <span>Next</span>}
    </nav>
  );
};

export default Pagination;
