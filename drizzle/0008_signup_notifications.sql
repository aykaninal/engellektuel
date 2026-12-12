CREATE TABLE `hub_signup_notifications` (
	`owner_id` text PRIMARY KEY NOT NULL,
	`site_key` text NOT NULL,
	`created_at` text NOT NULL,
	`sent_at` text,
	`mail_claim` text,
	`mail_claimed_at` integer,
	FOREIGN KEY (`owner_id`) REFERENCES `hub_accounts`(`owner_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`site_key`) REFERENCES `hub_sites`(`site_key`) ON UPDATE no action ON DELETE no action
);
