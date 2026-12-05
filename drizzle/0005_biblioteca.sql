CREATE TABLE `library_items` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`fileId` text NOT NULL,
	`createdAt` integer NOT NULL
);
