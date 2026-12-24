import { useAppSelector } from '@/store/hooks';
import { selectProducts } from '@/store/productsSlice';
import ProductCard from '@/components/ProductCard/ProductCard';

const ProductList = () => {
  const products = useAppSelector(selectProducts);
  return (
    <section>
      <h2>Product List</h2>
      <ul className="product-list">
        {products.map((item) => (
          <li key={item.id}>
            <ProductCard product={item} />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default ProductList;
