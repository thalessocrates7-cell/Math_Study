ALTER TABLE "mock_runs" ADD COLUMN "preparation" "preparation" DEFAULT 'exam4' NOT NULL;--> statement-breakpoint
ALTER TABLE "settings" ADD COLUMN "final_test_settings" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "students" ADD COLUMN "final_test_profile" jsonb DEFAULT '{}'::jsonb NOT NULL;