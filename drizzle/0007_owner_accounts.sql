CREATE TABLE `hub_accounts` (
	`owner_id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`first_name` text NOT NULL,
	`last_name` text NOT NULL,
	`birth_date` text NOT NULL,
	`gender` text NOT NULL,
	`account_type` text NOT NULL,
	`company_name` text NOT NULL,
	`phone` text NOT NULL,
	`password_hash` text NOT NULL,
	`auth_version` integer DEFAULT 1 NOT NULL,
	`revision` integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `hub_account_email` ON `hub_accounts` (`email`);--> statement-breakpoint
CREATE TABLE `hub_sessions` (
	`session_hash` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`auth_version` integer NOT NULL,
	`expires_at` integer NOT NULL,
	FOREIGN KEY (`owner_id`) REFERENCES `hub_accounts`(`owner_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `hub_session_expiry` ON `hub_sessions` (`expires_at`);--> statement-breakpoint
CREATE INDEX `hub_session_owner` ON `hub_sessions` (`owner_id`);