-- Run once against the existing minlight_music database before enabling
-- the Spring Boot "prod" profile (which uses ddl-auto=validate).
-- Back up the database first.
ALTER TABLE songs
    ADD COLUMN lyrics LONGTEXT NULL,
    ADD COLUMN youtube_video_id VARCHAR(30) NULL;
