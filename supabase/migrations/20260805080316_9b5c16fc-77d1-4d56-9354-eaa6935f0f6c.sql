CREATE OR REPLACE FUNCTION public.finalize_paid_order(_order_id uuid, _payment_id text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _order public.orders%ROWTYPE;
  _item RECORD;
  _updated int;
BEGIN
  SELECT * INTO _order FROM public.orders WHERE id = _order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF _order.status <> 'pending' THEN
    RETURN; -- already finalized, idempotent
  END IF;

  FOR _item IN
    SELECT product_id, SUM(qty) AS qty
    FROM public.order_items
    WHERE order_id = _order_id AND product_id IS NOT NULL
    GROUP BY product_id
  LOOP
    UPDATE public.products
       SET stock = stock - _item.qty
     WHERE id = _item.product_id
       AND stock >= _item.qty;
    GET DIAGNOSTICS _updated = ROW_COUNT;
    IF _updated = 0 THEN
      RAISE EXCEPTION 'Insufficient stock for product %', _item.product_id;
    END IF;
  END LOOP;

  UPDATE public.orders
     SET status = CASE WHEN payment_method = 'cod' THEN 'pending'::order_status ELSE 'paid'::order_status END,
         razorpay_payment_id = COALESCE(_payment_id, razorpay_payment_id)
   WHERE id = _order_id;

  DELETE FROM public.cart_items WHERE user_id = _order.user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.finalize_paid_order(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.finalize_paid_order(uuid, text) TO service_role;