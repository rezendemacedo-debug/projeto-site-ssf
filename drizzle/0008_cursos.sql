CREATE TABLE `course_lessons` (
	`id` text PRIMARY KEY NOT NULL,
	`courseSlug` text NOT NULL,
	`title` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`youtubeId` text DEFAULT '' NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`fileId` text,
	`createdAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `course_lessons_course` ON `course_lessons` (`courseSlug`,`position`);--> statement-breakpoint
CREATE TABLE `course_settings` (
	`courseSlug` text PRIMARY KEY NOT NULL,
	`openToAll` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE `enrollments` (
	`courseSlug` text NOT NULL,
	`userId` text NOT NULL,
	`grantedAt` integer NOT NULL,
	PRIMARY KEY(`courseSlug`, `userId`),
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `lesson_progress` (
	`userId` text NOT NULL,
	`lessonId` text NOT NULL,
	`doneAt` integer NOT NULL,
	PRIMARY KEY(`userId`, `lessonId`),
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`lessonId`) REFERENCES `course_lessons`(`id`) ON UPDATE no action ON DELETE cascade
);
