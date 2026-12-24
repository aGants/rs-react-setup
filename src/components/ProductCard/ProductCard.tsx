import { add, remove, selectItemQuantity, setQuantity } from '@/store/cartSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { Product } from '@/store/productsSlice';

type ProductCardProps = { product: Product };

const ProductCard = ({ product }: ProductCardProps) => {
  const count = useAppSelector((state) => selectItemQuantity(state, product.id));
  const dispatch = useAppDispatch();
  return (
    <article className="product-card">
      <img src={product.image} alt="" />
      <h3>{product.title}</h3>
      <p className="product-price">${product.price.toFixed(2)}</p>
      <div className="product-actions">
        <button
          type="button"
          aria-label={`Decrease ${product.title}`}
          disabled={count === 0}
          onClick={() => dispatch(setQuantity({ id: product.id, quantity: count - 1 }))}
        >
          -
        </button>
        <span className="product-count">{count}</span>
        <button
          type="button"
          aria-label={`Add ${product.title}`}
          onClick={() => dispatch(add(product.id))}
        >
          +
        </button>
        <button
          type="button"
          aria-label={`Delete ${product.title}`}
          disabled={count === 0}
          onClick={() => dispatch(remove(product.id))}
        >
          Delete
        </button>
      </div>
    </article>
  );
};

export default ProductCard;
