ALTER TYPE "public"."timer_trigger" ADD VALUE 'DIAPO';--> statement-breakpoint
ALTER TABLE "timer" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "timer" ALTER COLUMN "status" SET DATA TYPE timer_status USING "status"::text::timer_status;--> statement-breakpoint
ALTER TABLE "timer" ALTER COLUMN "status" SET DEFAULT 'PENDING';--> statement-breakpoint
ALTER TABLE "timer" ADD COLUMN "trigger_type" timer_trigger DEFAULT 'AUDIO' NOT NULL;