CREATE OR REPLACE FUNCTION private.has_purchased(_user_id uuid, _product_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.order_items oi
    JOIN public.orders o ON o.id = oi.order_id
    WHERE oi.product_id = _product_id
      AND o.user_id = _user_id
      AND o.status IN ('paid','processing','packed','shipped','delivered')
  )
$$;

CREATE OR REPLACE FUNCTION public.has_purchased(_user_id uuid, _product_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, private, pg_temp
AS $$
  SELECT private.has_purchased(_user_id, _product_id)
$$;

REVOKE ALL ON FUNCTION private.has_purchased(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.has_purchased(uuid, uuid) TO authenticated, service_role;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;
