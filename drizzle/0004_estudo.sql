CREATE TABLE `files` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`mime` text NOT NULL,
	`size` integer NOT NULL,
	`ownerType` text NOT NULL,
	`ownerId` text NOT NULL,
	`createdAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `files_owner` ON `files` (`ownerType`,`ownerId`);--> statement-breakpoint
CREATE TABLE `studies` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`day` text NOT NULL,
	`reference` text DEFAULT '' NOT NULL,
	`author` text DEFAULT '' NOT NULL,
	`readings` text DEFAULT '' NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`peshat` text DEFAULT '' NOT NULL,
	`remez` text DEFAULT '' NOT NULL,
	`derash` text DEFAULT '' NOT NULL,
	`sod` text DEFAULT '' NOT NULL,
	`meditation` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	`publishedAt` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `studies_slug_unique` ON `studies` (`slug`);--> statement-breakpoint
CREATE INDEX `studies_day` ON `studies` (`day`);--> statement-breakpoint
CREATE TABLE `study_views` (
	`studyId` text NOT NULL,
	`userId` text NOT NULL,
	`count` integer DEFAULT 1 NOT NULL,
	`lastAt` integer NOT NULL,
	PRIMARY KEY(`studyId`, `userId`),
	FOREIGN KEY (`studyId`) REFERENCES `studies`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `study_views_last` ON `study_views` (`lastAt`);