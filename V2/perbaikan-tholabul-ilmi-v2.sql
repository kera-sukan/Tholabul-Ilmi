-- THOLABUL ILMI V2 - MIGRASI PERBAIKAN AKSES & ABSENSI
-- Jalankan SATU KALI melalui Supabase SQL Editor setelah backup.
-- Tidak menghapus data dan tidak mengubah struktur tabel.

BEGIN;

-- 1. Hak akses Admin aktif tetap menggunakan helper yang sudah ada.
-- 2. Samakan role helper dengan nilai profiles_role_check: admin, guru, wali.

CREATE OR REPLACE FUNCTION public.can_manage_learning_group(p_group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT public.is_active_admin()
      OR EXISTS (
        SELECT 1
        FROM public.profiles p
        JOIN public.teacher_group_assignments tga
          ON tga.teacher_id = p.id
        WHERE p.id = auth.uid()
          AND p.role = 'guru'
          AND p.account_status = 'active'
          AND tga.group_id = p_group_id
          AND tga.ended_at IS NULL
      );
$function$;

CREATE OR REPLACE FUNCTION public.can_access_student(p_student_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.student_guardians sg
      ON sg.guardian_profile_id = p.id
    WHERE p.id = auth.uid()
      AND p.role = 'wali'
      AND p.account_status = 'active'
      AND sg.student_id = p_student_id
  );
$function$;

CREATE OR REPLACE FUNCTION public.can_access_learning_schedule(p_schedule_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.student_guardians sg
      ON sg.guardian_profile_id = p.id
    JOIN public.learning_schedules ls
      ON ls.id = p_schedule_id
    WHERE p.id = auth.uid()
      AND p.role = 'wali'
      AND p.account_status = 'active'
      AND (
        EXISTS (
          SELECT 1
          FROM public.student_group_history sgh
          WHERE sgh.student_id = sg.student_id
            AND sgh.group_id = ls.group_id
            AND sgh.ended_at IS NULL
        )
        OR EXISTS (
          SELECT 1
          FROM public.schedule_students ss
          WHERE ss.schedule_id = ls.id
            AND ss.student_id = sg.student_id
        )
      )
  );
$function$;

-- 3. Murid hanya dapat dibaca oleh Admin, Guru pada kelompok tugasnya,
--    atau Wali yang memang terhubung dengan murid tersebut.
DROP POLICY IF EXISTS "Guru read assigned students" ON public.students;
CREATE POLICY "Guru read assigned students"
ON public.students FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.student_group_history sgh
    WHERE sgh.student_id = students.id
      AND sgh.ended_at IS NULL
      AND public.can_manage_learning_group(sgh.group_id)
  )
  OR EXISTS (
    SELECT 1
    FROM public.schedule_students ss
    JOIN public.learning_schedules ls
      ON ls.id = ss.schedule_id
    WHERE ss.student_id = students.id
      AND public.can_manage_learning_group(ls.group_id)
  )
);

DROP POLICY IF EXISTS "Wali read linked students" ON public.students;
CREATE POLICY "Wali read linked students"
ON public.students FOR SELECT TO authenticated
USING (public.can_access_student(id));

-- 4. Ganti kebijakan absensi yang memiliki perbandingan group_id keliru.
DROP POLICY IF EXISTS "teachers_insert_attendance" ON public.attendance_records;
CREATE POLICY "teachers_insert_attendance"
ON public.attendance_records FOR INSERT TO authenticated
WITH CHECK (
  public.can_manage_learning_group(group_id)
  AND (
    EXISTS (
      SELECT 1
      FROM public.student_group_history sgh
      WHERE sgh.student_id = attendance_records.student_id
        AND sgh.group_id = attendance_records.group_id
        AND sgh.ended_at IS NULL
    )
    OR (
      schedule_id IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM public.schedule_students ss
        WHERE ss.schedule_id = attendance_records.schedule_id
          AND ss.student_id = attendance_records.student_id
      )
    )
  )
  AND (
    (
      schedule_id IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM public.learning_schedules ls
        WHERE ls.id = attendance_records.schedule_id
          AND ls.group_id = attendance_records.group_id
      )
    )
    OR
    (
      schedule_id IS NULL
      AND EXISTS (
        SELECT 1
        FROM public.app_settings s
        WHERE s.setting_key = 'attendance_without_schedule'
          AND COALESCE((s.setting_value ->> 'enabled')::boolean, false) = true
      )
    )
  )
);

DROP POLICY IF EXISTS "teachers_update_attendance" ON public.attendance_records;
CREATE POLICY "teachers_update_attendance"
ON public.attendance_records FOR UPDATE TO authenticated
USING (public.can_manage_learning_group(group_id))
WITH CHECK (
  public.can_manage_learning_group(group_id)
  AND (
    EXISTS (
      SELECT 1
      FROM public.student_group_history sgh
      WHERE sgh.student_id = attendance_records.student_id
        AND sgh.group_id = attendance_records.group_id
        AND sgh.ended_at IS NULL
    )
    OR (
      schedule_id IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM public.schedule_students ss
        WHERE ss.schedule_id = attendance_records.schedule_id
          AND ss.student_id = attendance_records.student_id
      )
    )
  )
  AND (
    (
      schedule_id IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM public.learning_schedules ls
        WHERE ls.id = attendance_records.schedule_id
          AND ls.group_id = attendance_records.group_id
      )
    )
    OR
    (
      schedule_id IS NULL
      AND EXISTS (
        SELECT 1
        FROM public.app_settings s
        WHERE s.setting_key = 'attendance_without_schedule'
          AND COALESCE((s.setting_value ->> 'enabled')::boolean, false) = true
      )
    )
  )
);

COMMIT;

-- Catatan: fungsi advance_* dan assign_reading_position sudah memakai role
-- 'guru' pada ekspor database; tidak perlu disentuh.
-- Trigger guard_manual_attendance juga memeriksa kecocokan jadwal/kelompok.
