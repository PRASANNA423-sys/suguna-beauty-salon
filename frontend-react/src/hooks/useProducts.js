import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';

function toTimestampMillis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  if (typeof value === 'number') return value;
  const parsed = Date.parse(String(value));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function normalizeProduct(docSnap) {
  const data = docSnap.data() || {};
  const category = String(data.category || data.brandCategory || '').trim();
  const brand = String(data.brand || '').trim();

  return {
    id: docSnap.id,
    name: String(data.name || '').trim(),
    category,
    brand,
    price: Number(data.price) || 0,
    description: String(data.description || '').trim(),
    ingredients: String(data.ingredients || '').trim(),
    usage: String(data.usage || '').trim(),
    volume: String(data.volume || '').trim(),
    imageUrl: String(data.imageUrl || data.imageData || '').trim(),
    orderUrl: String(data.orderUrl || '').trim(),
    inStock: data.inStock !== false,
    createdAtMs: toTimestampMillis(data.createdAt),
    updatedAtMs: toTimestampMillis(data.updatedAt),
  };
}

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setProducts([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const productsRef = collection(db, 'products');

    const unsubscribe = onSnapshot(
      productsRef,
      (snapshot) => {
        const items = snapshot.docs
          .map(normalizeProduct)
          .filter((item) => item.name.length > 0)
          .sort((a, b) => b.createdAtMs - a.createdAtMs || a.name.localeCompare(b.name));

        setProducts(items);
        setError(null);
        setLoading(false);
      },
      (err) => {
        console.error('Failed to subscribe to products collection:', err);
        setError('Unable to load the live collection right now.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const categories = useMemo(() => {
    const unique = new Set();
    products.forEach((product) => {
      if (product.category) {
        unique.add(product.category);
      }
    });
    return ['All', ...Array.from(unique).sort((a, b) => a.localeCompare(b))];
  }, [products]);

  return {
    products,
    categories,
    loading,
    error,
    isConfigured: isFirebaseConfigured,
  };
}
