CREATE OR REPLACE FUNCTION public.uf_save_user(
  user_data json
)
 RETURNS integer
 LANGUAGE plpgsql
AS $function$
BEGIN	

INSERT INTO tbl_user(firstname, lastname, password, username, is_active, is_admin
)
SELECT firstname, lastname, password, username, is_active, is_admin
FROM json_populate_record(NULL::tbl_user, user_data);

RETURN 1;
END;                  
$function$
;