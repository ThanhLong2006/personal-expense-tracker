ALTER TABLE news_articles
    ADD COLUMN seo_title VARCHAR(500) NULL,
    ADD COLUMN meta_description VARCHAR(500) NULL,
    ADD COLUMN focus_keyword VARCHAR(200) NULL,
    ADD COLUMN thumbnail_alt VARCHAR(500) NULL;
