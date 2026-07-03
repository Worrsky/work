CREATE DATABASE IF NOT EXISTS `yumanus` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `yumanus_biz` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `yumanus`;
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `student`;
CREATE TABLE `student` (
  `id` VARCHAR(36) NOT NULL COMMENT '用户ID',
  `name` VARCHAR(64) NOT NULL COMMENT '姓名',
  `email` VARCHAR(128) NOT NULL COMMENT '邮箱',
  `password` VARCHAR(255) NOT NULL COMMENT '密码（bcrypt加密）',
  `major` VARCHAR(128) DEFAULT NULL COMMENT '专业',
  `school` VARCHAR(128) DEFAULT NULL COMMENT '学校',
  `grade` VARCHAR(32) DEFAULT NULL COMMENT '年级',
  `level` INT NOT NULL DEFAULT 1 COMMENT '等级',
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '状态：0禁用，1启用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='学生用户表';

DROP TABLE IF EXISTS `training_stats`;
CREATE TABLE `training_stats` (
  `id` VARCHAR(36) NOT NULL COMMENT '统计ID',
  `student_id` VARCHAR(36) NOT NULL COMMENT '学生ID',
  `total_sessions` INT NOT NULL DEFAULT 0 COMMENT '训练总次数',
  `total_duration_min` INT NOT NULL DEFAULT 0 COMMENT '总时长（分钟）',
  `avg_score` DECIMAL(5,2) DEFAULT NULL COMMENT '平均分数',
  `materials_count` INT NOT NULL DEFAULT 0 COMMENT '材料数量',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_student_id` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='训练统计表';

DROP TABLE IF EXISTS `material`;
CREATE TABLE `material` (
  `id` VARCHAR(36) NOT NULL COMMENT '材料ID',
  `owner_id` VARCHAR(36) NOT NULL COMMENT '所有者ID',
  `title` VARCHAR(255) NOT NULL COMMENT '标题',
  `type` VARCHAR(32) NOT NULL DEFAULT 'pdf' COMMENT '类型',
  `status` VARCHAR(32) NOT NULL DEFAULT 'pending' COMMENT '状态',
  `progress` INT NOT NULL DEFAULT 0 COMMENT '进度',
  `page_count` INT NOT NULL DEFAULT 0 COMMENT '页数',
  `uploaded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_owner_id` (`owner_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='材料表';

DROP TABLE IF EXISTS `chunk`;
CREATE TABLE `chunk` (
  `id` VARCHAR(36) NOT NULL COMMENT '分块ID',
  `doc_id` VARCHAR(36) NOT NULL COMMENT '文档ID',
  `page` INT NOT NULL COMMENT '页码',
  `section` VARCHAR(128) DEFAULT NULL COMMENT '章节',
  `type` VARCHAR(32) NOT NULL DEFAULT 'text' COMMENT '类型',
  `content` TEXT NOT NULL COMMENT '内容',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_doc_id` (`doc_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='文档分块表';

DROP TABLE IF EXISTS `judge`;
CREATE TABLE `judge` (
  `id` VARCHAR(36) NOT NULL COMMENT '评委ID',
  `name` VARCHAR(64) NOT NULL COMMENT '评委姓名',
  `title` VARCHAR(64) DEFAULT NULL COMMENT '职称',
  `specialty` VARCHAR(128) DEFAULT NULL COMMENT '专业领域',
  `active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评委表';

USE `yumanus_biz`;
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `training`;
CREATE TABLE `training` (
  `id` VARCHAR(36) NOT NULL COMMENT '训练ID',
  `owner_id` VARCHAR(36) NOT NULL COMMENT '所有者ID',
  `material_id` VARCHAR(36) DEFAULT NULL COMMENT '材料ID',
  `title` VARCHAR(255) NOT NULL COMMENT '训练标题',
  `mode` VARCHAR(32) NOT NULL COMMENT '训练模式',
  `status` VARCHAR(32) NOT NULL DEFAULT 'running' COMMENT '状态',
  `judge_ids` VARCHAR(512) DEFAULT NULL COMMENT '评委ID列表',
  `step_index` INT NOT NULL DEFAULT 0 COMMENT '当前步骤',
  `started_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '开始时间',
  `ended_at` DATETIME DEFAULT NULL COMMENT '结束时间',
  `duration_min` INT DEFAULT NULL COMMENT '时长（分钟）',
  `turns_count` INT DEFAULT NULL COMMENT '回合数',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_owner_id` (`owner_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='训练会话表';

DROP TABLE IF EXISTS `dialog_turn`;
CREATE TABLE `dialog_turn` (
  `id` VARCHAR(36) NOT NULL COMMENT '对话ID',
  `training_id` VARCHAR(36) NOT NULL COMMENT '训练ID',
  `role` VARCHAR(32) NOT NULL COMMENT '角色',
  `content` TEXT NOT NULL COMMENT '内容',
  `turn_index` INT NOT NULL COMMENT '回合索引',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_training_id` (`training_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='对话回合表';

DROP TABLE IF EXISTS `gap`;
CREATE TABLE `gap` (
  `id` VARCHAR(36) NOT NULL COMMENT '漏洞ID',
  `training_id` VARCHAR(36) NOT NULL COMMENT '训练ID',
  `type` VARCHAR(32) NOT NULL COMMENT '漏洞类型',
  `text` TEXT NOT NULL COMMENT '漏洞描述',
  `turn_index` INT NOT NULL COMMENT '回合索引',
  `resolved` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已解决',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_training_id` (`training_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='漏洞检测表';

DROP TABLE IF EXISTS `report`;
CREATE TABLE `report` (
  `id` VARCHAR(36) NOT NULL COMMENT '报告ID',
  `training_id` VARCHAR(36) NOT NULL COMMENT '训练ID',
  `overall_score` DECIMAL(5,2) NOT NULL COMMENT '综合评分',
  `radar_json` JSON NOT NULL COMMENT '雷达图数据',
  `suggestions` JSON DEFAULT NULL COMMENT '建议列表',
  `highlights` JSON DEFAULT NULL COMMENT '亮点列表',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_training_id` (`training_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评估报告表';

DROP TABLE IF EXISTS `suggestion`;
CREATE TABLE `suggestion` (
  `id` VARCHAR(36) NOT NULL COMMENT '建议ID',
  `report_id` VARCHAR(36) NOT NULL COMMENT '报告ID',
  `text` TEXT NOT NULL COMMENT '建议内容',
  `type` VARCHAR(32) DEFAULT NULL COMMENT '类型',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_report_id` (`report_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='建议表';

DROP TABLE IF EXISTS `long_term_memory`;
CREATE TABLE `long_term_memory` (
  `id` VARCHAR(36) NOT NULL COMMENT '记忆ID',
  `student_id` VARCHAR(36) NOT NULL COMMENT '学生ID',
  `content` TEXT NOT NULL COMMENT '记忆内容',
  `category` VARCHAR(64) DEFAULT NULL COMMENT '分类',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_student_id` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='长期记忆表';

DROP TABLE IF EXISTS `judge_interaction_log`;
CREATE TABLE `judge_interaction_log` (
  `id` VARCHAR(36) NOT NULL COMMENT '日志ID',
  `judge_id` VARCHAR(36) NOT NULL COMMENT '评委ID',
  `training_id` VARCHAR(36) NOT NULL COMMENT '训练ID',
  `action` VARCHAR(64) NOT NULL COMMENT '操作类型',
  `details` JSON DEFAULT NULL COMMENT '操作详情',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_judge_id` (`judge_id`),
  KEY `idx_training_id` (`training_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评委交互日志表';

SET FOREIGN_KEY_CHECKS = 1;
