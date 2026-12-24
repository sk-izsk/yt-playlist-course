CREATE INDEX "notes_lesson_idx" ON "notes" USING btree ("lesson_id");--> statement-breakpoint
CREATE INDEX "practice_lesson_idx" ON "practice" USING btree ("lesson_id");--> statement-breakpoint
CREATE INDEX "quiz_lesson_idx" ON "quiz" USING btree ("lesson_id");