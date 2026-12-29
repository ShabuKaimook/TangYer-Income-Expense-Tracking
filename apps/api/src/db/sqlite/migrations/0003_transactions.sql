CREATE TABLE `transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`type` text NOT NULL,
	`amount_satang` integer NOT NULL,
	`fee_satang` integer DEFAULT 0 NOT NULL,
	`category_id` text,
	`account_id` text,
	`counterparty` text NOT NULL,
	`memo` text,
	`slip_date` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "transactions_amount" CHECK("transactions"."amount_satang" > 0 AND "transactions"."fee_satang" >= 0),
	CONSTRAINT "transactions_category" CHECK(("transactions"."type" = 'transfer') = ("transactions"."category_id" IS NULL))
);
--> statement-breakpoint
CREATE INDEX `transactions_user_date` ON `transactions` (`user_id`,`slip_date`,`id`);--> statement-breakpoint
CREATE INDEX `transactions_user_category_date` ON `transactions` (`user_id`,`category_id`,`slip_date`);