CREATE TABLE `extras_fork` (
	`userId` text NOT NULL,
	`fork` text NOT NULL,
	`deleteEnabledAt` integer,
	`syncEnabledAt` integer,
	`mergedScanAt` integer,
	`createdAt` integer NOT NULL,
	PRIMARY KEY(`userId`, `fork`),
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `extras_pr` (
	`userId` text NOT NULL,
	`prId` text NOT NULL,
	`fork` text NOT NULL,
	`headRef` text NOT NULL,
	`headOid` text,
	`mergedAt` integer NOT NULL,
	`branchHandledAt` integer,
	`defaultHandledAt` integer,
	`createdAt` integer NOT NULL,
	PRIMARY KEY(`userId`, `prId`),
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `rebase_settings` (
	`userId` text PRIMARY KEY NOT NULL,
	`allowUnsignedRebases` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `stack` ADD `mergedPrs` text;
--> statement-breakpoint
CREATE INDEX `stack_user_archive_idx` ON `stack` (`userId`,`archivedAt`,`id`) WHERE "stack"."archivedAt" is not null;
