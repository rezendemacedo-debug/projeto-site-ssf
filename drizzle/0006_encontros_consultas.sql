CREATE TABLE `consultations` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`mode` text NOT NULL,
	`preferred` text DEFAULT '' NOT NULL,
	`topic` text DEFAULT '' NOT NULL,
	`consentAt` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`scheduledFor` text DEFAULT '' NOT NULL,
	`createdAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `consultations_user` ON `consultations` (`userId`);--> statement-breakpoint
CREATE TABLE `events` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`startsAt` integer NOT NULL,
	`neighborhood` text DEFAULT '' NOT NULL,
	`address` text DEFAULT '' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`capacity` integer DEFAULT 0 NOT NULL,
	`createdAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `events_starts` ON `events` (`startsAt`);--> statement-breakpoint
CREATE TABLE `rsvps` (
	`eventId` text NOT NULL,
	`userId` text NOT NULL,
	`people` integer DEFAULT 1 NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`createdAt` integer NOT NULL,
	PRIMARY KEY(`eventId`, `userId`),
	FOREIGN KEY (`eventId`) REFERENCES `events`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
