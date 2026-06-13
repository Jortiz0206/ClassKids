import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useSupabaseQuery<T = any>(
  tableName: string,
  queryFn?: (builder: any) => any,
  deps: any[] = []
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    try {
      let builder = (supabase as any).from(tableName).select("*");
      if (queryFn) builder = queryFn(builder);
      const { data: result, error: err } = await builder;
      if (err) throw err;
      setData((result || []) as T[]);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [tableName, ...deps]);

  useEffect(() => { refetch(); }, [refetch]);

  return { data, loading, error, refetch };
}
