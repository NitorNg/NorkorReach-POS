import React from "react";
import {
  fetchAllProductsAdmin,
  updateProductActiveStatus,
} from "../services/products";
import type { ProductAdminRow } from "../types";

export function useManageProducts(onChange?: () => void | Promise<void>) {
  const [products, setProducts] = React.useState<ProductAdminRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data, error } = await fetchAllProductsAdmin();
      if (cancelled) return;
      if (error) {
        setErrorMsg(error);
      } else {
        setProducts(data);
      }
      setIsLoading(false);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const setProductActive = React.useCallback(
    async (id: string, active: boolean): Promise<boolean> => {
      setBusyId(id);
      setErrorMsg(null);
      const err = await updateProductActiveStatus(id, active);
      setBusyId(null);
      if (err) {
        setErrorMsg(err);
        return false;
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, active } : p))
      );
      await onChange?.();
      return true;
    },
    [onChange]
  );

  return {
    products,
    isLoading,
    errorMsg,
    busyId,
    setProductActive,
  };
}
