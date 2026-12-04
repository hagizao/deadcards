ALTER TABLE card_trades ADD COLUMN counter_of TEXT REFERENCES card_trades(id) ON DELETE SET NULL;
ALTER TABLE card_trades ADD COLUMN replaced_by TEXT REFERENCES card_trades(id) ON DELETE SET NULL;
CREATE UNIQUE INDEX card_trades_counter ON card_trades(counter_of) WHERE counter_of IS NOT NULL;

CREATE TRIGGER card_trade_counter_guard BEFORE INSERT ON card_trades
WHEN NEW.counter_of IS NOT NULL
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM card_trades parent WHERE parent.id = NEW.counter_of
      AND parent.status = 'pending' AND parent.expires_at > unixepoch()
      AND parent.recipient_id = NEW.sender_id AND parent.sender_id = NEW.recipient_id
  ) THEN RAISE(ABORT, 'trade_closed') END;
END;
CREATE TRIGGER card_trade_counter_replace AFTER INSERT ON card_trades
WHEN NEW.counter_of IS NOT NULL
BEGIN
  UPDATE card_trades SET status = 'cancelled', replaced_by = NEW.id, updated_at = unixepoch()
    WHERE id = NEW.counter_of;
END;

CREATE TABLE user_trade_lists (
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('wanted', 'offered')),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (user_id, player_id, kind)
);
CREATE INDEX user_trade_lists_card ON user_trade_lists(player_id, kind);
CREATE TRIGGER trade_list_received AFTER INSERT ON user_cards
BEGIN
  DELETE FROM user_trade_lists WHERE user_id = NEW.user_id AND player_id = NEW.player_id AND kind = 'wanted';
END;
CREATE TRIGGER trade_list_given AFTER DELETE ON user_cards
BEGIN
  DELETE FROM user_trade_lists WHERE user_id = OLD.user_id AND player_id = OLD.player_id AND kind = 'offered';
END;

CREATE TABLE trade_notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  trade_id TEXT NOT NULL REFERENCES card_trades(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('offer', 'counter', 'accepted', 'declined', 'cancelled', 'expired')),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  read_at INTEGER,
  UNIQUE (user_id, trade_id, kind)
);
CREATE INDEX trade_notifications_user ON trade_notifications(user_id, id DESC);
CREATE TRIGGER card_trade_notice_created AFTER INSERT ON card_trades
BEGIN
  INSERT INTO trade_notifications (user_id, trade_id, kind)
    VALUES (NEW.recipient_id, NEW.id, CASE WHEN NEW.counter_of IS NULL THEN 'offer' ELSE 'counter' END);
END;
CREATE TRIGGER card_trade_notice_closed AFTER UPDATE OF status ON card_trades
WHEN OLD.status = 'pending' AND NEW.status <> 'pending' AND NEW.replaced_by IS NULL
BEGIN
  INSERT OR IGNORE INTO trade_notifications (user_id, trade_id, kind)
    SELECT CASE WHEN NEW.status = 'cancelled' THEN NEW.recipient_id ELSE NEW.sender_id END, NEW.id, NEW.status;
  INSERT OR IGNORE INTO trade_notifications (user_id, trade_id, kind)
    SELECT NEW.recipient_id, NEW.id, 'expired' WHERE NEW.status = 'expired';
END;
INSERT INTO trade_notifications (user_id, trade_id, kind, created_at)
  SELECT recipient_id, id, 'offer', created_at FROM card_trades WHERE status = 'pending';
