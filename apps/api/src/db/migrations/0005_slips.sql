CREATE TABLE `slips` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`image_key` text NOT NULL,
	`image_type` text NOT NULL,
	`image_hash` text NOT NULL,
	`status` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `slips_user_hash` ON `slips` (`user_id`,`image_hash`);--> statement-breakpoint
CREATE INDEX `slips_user_status` ON `slips` (`user_id`,`status`,`created_at`);--> statement-breakpoint
ALTER TABLE `transactions` ADD `slip_id` text REFERENCES slips(id);--> statement-breakpoint
CREATE UNIQUE INDEX `transactions_slip` ON `transactions` (`slip_id`);