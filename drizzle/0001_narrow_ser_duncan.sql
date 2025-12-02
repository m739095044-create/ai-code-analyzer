CREATE TABLE `code_analyses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`language` varchar(50) NOT NULL,
	`code` text NOT NULL,
	`analysisResult` text NOT NULL,
	`qualityScore` int NOT NULL,
	`issuesCount` int NOT NULL DEFAULT 0,
	`securityIssuesCount` int NOT NULL DEFAULT 0,
	`performanceIssuesCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `code_analyses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`defaultLanguage` varchar(50) DEFAULT 'javascript',
	`autoAnalyze` boolean DEFAULT false,
	`qualityThreshold` int DEFAULT 70,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_settings_userId_unique` UNIQUE(`userId`)
);
