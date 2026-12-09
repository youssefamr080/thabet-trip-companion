ALTER TABLE public.transport_trips
  ADD COLUMN title text NOT NULL DEFAULT '',
  ADD COLUMN origin text NOT NULL DEFAULT '',
  ADD COLUMN destination text NOT NULL DEFAULT '',
  ADD COLUMN stops text[] NOT NULL DEFAULT '{}',
  ADD COLUMN arrive_time text NOT NULL DEFAULT '',
  ADD COLUMN description text NOT NULL DEFAULT '',
  ADD COLUMN trip_type text NOT NULL DEFAULT 'tourism',
  ADD COLUMN status text NOT NULL DEFAULT 'open',
  ADD COLUMN company_id uuid REFERENCES public.transport_companies(id),
  ADD COLUMN child_price numeric NOT NULL DEFAULT 0,
  ADD COLUMN discount_percent numeric NOT NULL DEFAULT 0,
  ADD COLUMN extra_fee numeric NOT NULL DEFAULT 0;
UPDATE public.transport_trips SET status = CASE WHEN active THEN 'open' ELSE 'draft' END;
ALTER TABLE public.transport_trips ADD CONSTRAINT trips_status_chk CHECK (status IN ('draft','open','completed','cancelled')),
  ADD CONSTRAINT trips_money_chk CHECK (child_price >= 0 AND extra_fee >= 0 AND discount_percent >= 0 AND discount_percent <= 100);
CREATE INDEX transport_trips_company_id_idx ON public.transport_trips(company_id);

DROP POLICY trips_read ON public.transport_trips;
CREATE POLICY trips_read ON public.transport_trips FOR SELECT TO authenticated USING (
  (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  OR (active AND EXISTS (SELECT 1 FROM public.transport_companies c WHERE c.user_id = (SELECT auth.uid()) AND c.active
      AND (transport_trips.company_id IS NULL OR transport_trips.company_id = c.id))));

DROP FUNCTION public.book_trip_seats(uuid, uuid, integer[], text, text);
CREATE FUNCTION public.book_trip_seats(_trip_id uuid, _company_id uuid, _seats integer[], _passenger text, _method text, _children integer DEFAULT 0)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE t public.transport_trips; v public.transport_vehicles; c public.transport_companies; is_admin boolean; new_id uuid; total numeric; n int; kids int; adult numeric; child numeric;
BEGIN
  is_admin := public.has_role(auth.uid(),'admin');
  SELECT * INTO c FROM public.transport_companies WHERE id=_company_id;
  IF c.id IS NULL OR NOT c.active THEN RAISE EXCEPTION 'Company unavailable'; END IF;
  IF NOT is_admin AND c.user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _method NOT IN ('instant','deferred') THEN RAISE EXCEPTION 'Invalid method'; END IF;
  IF coalesce(array_length(_seats,1),0)=0 OR array_length(_seats,1)<>(SELECT count(DISTINCT s) FROM unnest(_seats) s) THEN RAISE EXCEPTION 'Invalid seats'; END IF;
  n := array_length(_seats,1); kids := coalesce(_children,0);
  IF kids < 0 OR kids > n THEN RAISE EXCEPTION 'Invalid seats'; END IF;
  PERFORM pg_advisory_xact_lock(61001);
  SELECT * INTO t FROM public.transport_trips WHERE id=_trip_id FOR UPDATE;
  IF t.id IS NULL OR NOT t.active OR t.status <> 'open' OR t.travel_date < current_date THEN RAISE EXCEPTION 'Trip unavailable'; END IF;
  IF t.company_id IS NOT NULL AND t.company_id <> c.id THEN RAISE EXCEPTION 'Trip unavailable'; END IF;
  SELECT * INTO v FROM public.transport_vehicles WHERE id=t.vehicle_id;
  IF EXISTS (SELECT 1 FROM unnest(_seats) s WHERE s<1 OR s>v.capacity OR s = ANY(v.disabled_seats)) THEN RAISE EXCEPTION 'Seat unavailable'; END IF;
  IF EXISTS (SELECT 1 FROM public.transport_bookings b WHERE b.trip_id=t.id AND b.status IN ('pending','confirmed') AND b.seats && _seats) THEN RAISE EXCEPTION 'Seat unavailable'; END IF;
  adult := round(t.price * (100 - t.discount_percent) / 100, 2) + t.extra_fee;
  child := CASE WHEN t.child_price > 0 THEN t.child_price + t.extra_fee ELSE adult END;
  total := adult * (n - kids) + child * kids;
  INSERT INTO public.transport_bookings(code,company_id,trip,bus,seats,total,paid,status,method,due,travel_date,trip_id,passenger)
  VALUES ('BK-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6)), c.id, t.route, v.name||' • '||v.plate, _seats, total, 0,
          CASE WHEN is_admin THEN 'confirmed' ELSE 'pending' END, _method, t.travel_date, t.travel_date, t.id, left(coalesce(_passenger,''),100))
  RETURNING id INTO new_id;
  INSERT INTO public.transport_audit(booking_id,actor_id,action,after_value) VALUES(new_id,auth.uid(),'book',jsonb_build_object('trip',t.id,'seats',_seats,'children',kids));
  RETURN new_id;
END $function$;
REVOKE EXECUTE ON FUNCTION public.book_trip_seats(uuid, uuid, integer[], text, text, integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.book_trip_seats(uuid, uuid, integer[], text, text, integer) TO authenticated, service_role;