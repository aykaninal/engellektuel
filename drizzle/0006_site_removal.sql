CREATE TABLE `hub_site_removals` (
	`site_key` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`owner_email` text NOT NULL,
	`site_name` text NOT NULL,
	`origin` text NOT NULL,
	`service_mode` text NOT NULL,
	`site_created_at` text NOT NULL,
	`removed_at` text NOT NULL,
	`reason` text NOT NULL,
	`note` text NOT NULL,
	`sent_at` text,
	`mail_claim` text,
	`mail_claimed_at` integer,
	FOREIGN KEY (`site_key`) REFERENCES `hub_sites`(`site_key`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `hub_site_removals_pending` ON `hub_site_removals` (`sent_at`,`removed_at`);--> statement-breakpoint
DROP INDEX `hub_sites_owner_origin`;--> statement-breakpoint
ALTER TABLE `hub_sites` ADD `site_name` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `hub_sites` ADD `removed_at` text;--> statement-breakpoint
CREATE UNIQUE INDEX `hub_sites_active_owner_origin` ON `hub_sites` (`owner_id`,`origin`) WHERE "hub_sites"."removed_at" is null;