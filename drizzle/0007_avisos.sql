CREATE TABLE `site_notices` (
	`id` text PRIMARY KEY NOT NULL,
	`text` text NOT NULL,
	`link` text DEFAULT '' NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`createdAt` integer NOT NULL
);
