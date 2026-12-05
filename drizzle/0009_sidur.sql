CREATE TABLE `prayers` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`hebrewTitle` text DEFAULT '' NOT NULL,
	`section` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`hebrewText` text DEFAULT '' NOT NULL,
	`transliteration` text DEFAULT '' NOT NULL,
	`translation` text DEFAULT '' NOT NULL,
	`source` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`approvedAt` integer,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `prayers_section` ON `prayers` (`section`,`position`);