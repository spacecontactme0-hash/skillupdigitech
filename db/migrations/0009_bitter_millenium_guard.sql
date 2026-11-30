CREATE TABLE "course_pricing_configs" (
	"id" text PRIMARY KEY NOT NULL,
	"course_id" text,
	"pathway_id" text,
	"standard_price_ngn" integer DEFAULT 80000 NOT NULL,
	"full_payment_price_ngn" integer DEFAULT 50000 NOT NULL,
	"instalment_total_ngn" integer DEFAULT 60000 NOT NULL,
	"deposit_percentage" integer DEFAULT 50 NOT NULL,
	"balance_due_days" integer DEFAULT 30 NOT NULL,
	"allowed_delivery_modes" jsonb DEFAULT '["online"]'::jsonb NOT NULL,
	"is_accepting_applications" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "instructor_payout_accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"instructor_id" text NOT NULL,
	"bank_name" text NOT NULL,
	"bank_code" text NOT NULL,
	"account_name" text NOT NULL,
	"account_number_encrypted" text NOT NULL,
	"account_number_last4" text NOT NULL,
	"is_primary" boolean DEFAULT true NOT NULL,
	"verification_status" text DEFAULT 'pending' NOT NULL,
	"verified_by" text,
	"verified_at" timestamp,
	"internal_notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "one_time_access_tokens" (
	"id" text PRIMARY KEY NOT NULL,
	"token_hash" text NOT NULL,
	"user_id" text NOT NULL,
	"purpose" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"used_at" timestamp,
	"attempts" integer DEFAULT 0 NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "one_time_access_tokens_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "scholarship_applications" (
	"id" text PRIMARY KEY NOT NULL,
	"application_id" text NOT NULL,
	"student_id" text NOT NULL,
	"programme_id" text NOT NULL,
	"pathway_id" text,
	"course_id" text,
	"delivery_mode" text NOT NULL,
	"reason" text NOT NULL,
	"why_skillup" text NOT NULL,
	"financial_circumstances" text NOT NULL,
	"supporting_info" text,
	"status" text DEFAULT 'pending_review' NOT NULL,
	"internal_notes" text,
	"reviewed_by" text,
	"reviewed_at" timestamp,
	"decision_date" timestamp,
	"rejection_reason" text,
	"application_fee_ngn" integer DEFAULT 20500 NOT NULL,
	"fee_payment_reference" text,
	"fee_paid_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "scholarship_applications_application_id_unique" UNIQUE("application_id")
);
--> statement-breakpoint
CREATE TABLE "student_applications" (
	"id" text PRIMARY KEY NOT NULL,
	"application_reference" text NOT NULL,
	"student_id" text NOT NULL,
	"programme_id" text NOT NULL,
	"pathway_id" text,
	"course_id" text,
	"delivery_mode" text NOT NULL,
	"payment_option" text NOT NULL,
	"reference_price_ngn" integer DEFAULT 0 NOT NULL,
	"payable_amount_ngn" integer DEFAULT 0 NOT NULL,
	"amount_paid_ngn" integer DEFAULT 0 NOT NULL,
	"outstanding_balance_ngn" integer DEFAULT 0 NOT NULL,
	"deposit_amount_ngn" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'submitted' NOT NULL,
	"cohort_id" text,
	"cohort_commencement_date" timestamp,
	"admission_confirmed_at" timestamp,
	"acknowledged_at" timestamp,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "student_applications_application_reference_unique" UNIQUE("application_reference")
);
--> statement-breakpoint
ALTER TABLE "course_pricing_configs" ADD CONSTRAINT "course_pricing_configs_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_pricing_configs" ADD CONSTRAINT "course_pricing_configs_pathway_id_programme_pathways_id_fk" FOREIGN KEY ("pathway_id") REFERENCES "public"."programme_pathways"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "instructor_payout_accounts" ADD CONSTRAINT "instructor_payout_accounts_instructor_id_users_id_fk" FOREIGN KEY ("instructor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "instructor_payout_accounts" ADD CONSTRAINT "instructor_payout_accounts_verified_by_users_id_fk" FOREIGN KEY ("verified_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "one_time_access_tokens" ADD CONSTRAINT "one_time_access_tokens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scholarship_applications" ADD CONSTRAINT "scholarship_applications_application_id_student_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."student_applications"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scholarship_applications" ADD CONSTRAINT "scholarship_applications_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scholarship_applications" ADD CONSTRAINT "scholarship_applications_programme_id_academic_programmes_id_fk" FOREIGN KEY ("programme_id") REFERENCES "public"."academic_programmes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scholarship_applications" ADD CONSTRAINT "scholarship_applications_pathway_id_programme_pathways_id_fk" FOREIGN KEY ("pathway_id") REFERENCES "public"."programme_pathways"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scholarship_applications" ADD CONSTRAINT "scholarship_applications_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scholarship_applications" ADD CONSTRAINT "scholarship_applications_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_applications" ADD CONSTRAINT "student_applications_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_applications" ADD CONSTRAINT "student_applications_programme_id_academic_programmes_id_fk" FOREIGN KEY ("programme_id") REFERENCES "public"."academic_programmes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_applications" ADD CONSTRAINT "student_applications_pathway_id_programme_pathways_id_fk" FOREIGN KEY ("pathway_id") REFERENCES "public"."programme_pathways"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_applications" ADD CONSTRAINT "student_applications_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_applications" ADD CONSTRAINT "student_applications_cohort_id_cohorts_id_fk" FOREIGN KEY ("cohort_id") REFERENCES "public"."cohorts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uniq_course_pricing_course_id" ON "course_pricing_configs" USING btree ("course_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uniq_course_pricing_pathway_id" ON "course_pricing_configs" USING btree ("pathway_id");--> statement-breakpoint
CREATE INDEX "idx_instructor_payout_inst" ON "instructor_payout_accounts" USING btree ("instructor_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uniq_one_time_tokens_hash" ON "one_time_access_tokens" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "idx_one_time_tokens_user_purpose" ON "one_time_access_tokens" USING btree ("user_id","purpose");--> statement-breakpoint
CREATE UNIQUE INDEX "uniq_scholarship_application_id" ON "scholarship_applications" USING btree ("application_id");--> statement-breakpoint
CREATE INDEX "idx_scholarship_student" ON "scholarship_applications" USING btree ("student_id");--> statement-breakpoint
CREATE INDEX "idx_scholarship_status" ON "scholarship_applications" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "uniq_student_app_ref" ON "student_applications" USING btree ("application_reference");--> statement-breakpoint
CREATE INDEX "idx_student_app_student_status" ON "student_applications" USING btree ("student_id","status");--> statement-breakpoint
CREATE INDEX "idx_student_app_programme" ON "student_applications" USING btree ("programme_id");--> statement-breakpoint
CREATE INDEX "idx_student_app_cohort" ON "student_applications" USING btree ("cohort_id");