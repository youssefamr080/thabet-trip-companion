CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ SELECT (_user_id = auth.uid() OR auth.role() = 'service_role') AND EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $function$;