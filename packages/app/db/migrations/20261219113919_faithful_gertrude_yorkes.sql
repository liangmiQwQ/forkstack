ALTER TABLE `stack` ADD `mergedPrs` text;--> statement-breakpoint
CREATE INDEX `stack_user_archive_idx` ON `stack` (`userId`,`archivedAt`,`id`) WHERE "stack"."archivedAt" is not null;