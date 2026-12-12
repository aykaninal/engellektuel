CREATE TABLE `hub_events` (
	`sequence` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`site_key` text NOT NULL,
	`event_id` text NOT NULL,
	`receipt_id` text NOT NULL,
	`policy_version` text NOT NULL,
	`action` text NOT NULL,
	`analytics` integer NOT NULL,
	`marketing` integer NOT NULL,
	`recorded_at` text NOT NULL,
	FOREIGN KEY (`site_key`) REFERENCES `hub_sites`(`site_key`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `hub_event_once` ON `hub_events` (`site_key`,`event_id`);--> statement-breakpoint
CREATE INDEX `hub_event_latest_receipt` ON `hub_events` (`site_key`,`policy_version`,`receipt_id`,`sequence`);--> statement-breakpoint
CREATE INDEX `hub_event_site_sequence` ON `hub_events` (`site_key`,`sequence`);--> statement-breakpoint
CREATE INDEX `hub_event_site_date` ON `hub_events` (`site_key`,`recorded_at`);--> statement-breakpoint
CREATE TABLE `hub_limits` (
	`bucket` text PRIMARY KEY NOT NULL,
	`hits` integer NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `hub_limit_expiry` ON `hub_limits` (`expires_at`);--> statement-breakpoint
CREATE TABLE `hub_policies` (
	`site_key` text NOT NULL,
	`policy_version` text NOT NULL,
	`privacy_url` text NOT NULL,
	`created_at` text NOT NULL,
	PRIMARY KEY(`site_key`, `policy_version`),
	FOREIGN KEY (`site_key`) REFERENCES `hub_sites`(`site_key`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `hub_sites` (
	`site_key` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`origin` text NOT NULL,
	`policy_version` text NOT NULL,
	`privacy_url` text NOT NULL,
	`rate_secret` text NOT NULL,
	`created_at` text NOT NULL,
	`connected_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `hub_sites_owner_origin` ON `hub_sites` (`owner_id`,`origin`);