-- Refuse ambiguous repairs: existing duplicates may contain different notes/progress.
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM lessons GROUP BY course_id, video_id, coalesce(start_sec, -1) HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Duplicate lessons found. Run scripts/audit-lesson-duplicates.ts and review a repair before migrating.';
  END IF;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX "lessons_video_chapter_unique" ON "lessons" USING btree ("course_id","video_id",coalesce("start_sec", -1));
