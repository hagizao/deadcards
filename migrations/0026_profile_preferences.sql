CREATE TABLE profile_preferences (
  user_id TEXT PRIMARY KEY NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  card_avatar INTEGER NOT NULL DEFAULT 0 CHECK (card_avatar IN (0, 1))
);
CREATE TRIGGER profile_avatar_card_removed AFTER DELETE ON profile_cards
BEGIN
  UPDATE profile_preferences SET card_avatar = 0 WHERE user_id = OLD.user_id;
END;
