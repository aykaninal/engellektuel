CREATE TABLE `hub_password_resets` (
	`request_id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`auth_version` integer NOT NULL,
	`lang` text NOT NULL,
	`expires_at` integer NOT NULL,
	`token_hash` text,
	`sent_at` text,
	`mail_claim` text,
	`mail_claimed_at` integer,
	FOREIGN KEY (`owner_id`) REFERENCES `hub_accounts`(`owner_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `hub_password_reset_verifier` ON `hub_password_resets` (`token_hash`);--> statement-breakpoint
CREATE INDEX `hub_password_reset_expiry` ON `hub_password_resets` (`expires_at`);