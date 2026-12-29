CREATE TABLE `budgets` (
	`user_id` text NOT NULL,
	`month` text NOT NULL,
	`amount_satang` integer NOT NULL,
	PRIMARY KEY(`user_id`, `month`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `category_budgets` (
	`user_id` text NOT NULL,
	`month` text NOT NULL,
	`category_id` text NOT NULL,
	`amount_satang` integer NOT NULL,
	PRIMARY KEY(`user_id`, `month`, `category_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`,`month`) REFERENCES `budgets`(`user_id`,`month`) ON UPDATE no action ON DELETE cascade
);
