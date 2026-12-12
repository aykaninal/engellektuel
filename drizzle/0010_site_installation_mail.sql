CREATE TABLE `hub_site_owner_mail` (
	`site_key` text PRIMARY KEY NOT NULL,
	`occasion` text NOT NULL,
	`lang` text NOT NULL,
	`created_at` text NOT NULL,
	`sent_at` text,
	`mail_claim` text,
	`mail_claimed_at` integer,
	FOREIGN KEY (`site_key`) REFERENCES `hub_sites`(`site_key`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `hub_site_owner_mail_pending` ON `hub_site_owner_mail` (`sent_at`,`created_at`);--> statement-breakpoint
ALTER TABLE `hub_sites` ADD `install_method` text DEFAULT 'manual' NOT NULL;