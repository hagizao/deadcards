CREATE TABLE card_trades (
  id TEXT PRIMARY KEY NOT NULL,
  method TEXT NOT NULL,
  sender_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  recipient_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled', 'expired')),
  terms_json TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  expires_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX card_trades_sender ON card_trades(sender_id, created_at DESC);
CREATE INDEX card_trades_recipient ON card_trades(recipient_id, created_at DESC);

CREATE TABLE card_trade_items (
  trade_id TEXT NOT NULL REFERENCES card_trades(id) ON DELETE CASCADE,
  side TEXT NOT NULL CHECK (side IN ('offered', 'requested')),
  player_id TEXT REFERENCES players(id) ON DELETE SET NULL,
  snapshot TEXT NOT NULL,
  PRIMARY KEY (trade_id, side, player_id)
);

-- A disponibilidade é conferida dentro da mesma instrução que efetiva a troca.
-- Duas aceitações concorrentes nunca podem transferir a mesma posse.
CREATE TRIGGER card_trade_accept_guard BEFORE UPDATE OF status ON card_trades
WHEN NEW.status = 'accepted'
BEGIN
  SELECT CASE WHEN OLD.status <> 'pending' THEN RAISE(ABORT, 'trade_closed') END;
  SELECT CASE WHEN OLD.expires_at <= unixepoch() THEN RAISE(ABORT, 'trade_expired') END;
  SELECT CASE WHEN EXISTS (
    SELECT 1 FROM card_trade_items item
    LEFT JOIN players player ON player.id = item.player_id
    LEFT JOIN user_cards owned ON owned.player_id = item.player_id
      AND owned.user_id = CASE item.side WHEN 'offered' THEN NEW.sender_id ELSE NEW.recipient_id END
    LEFT JOIN user_cards duplicate ON duplicate.player_id = item.player_id
      AND duplicate.user_id = CASE item.side WHEN 'offered' THEN NEW.recipient_id ELSE NEW.sender_id END
    WHERE item.trade_id = NEW.id AND (
      player.id IS NULL OR json_extract(player.extra_json, '$.inactive') = 1
      OR owned.user_id IS NULL OR duplicate.user_id IS NOT NULL
    )
  ) THEN RAISE(ABORT, 'trade_unavailable') END;
END;

CREATE TRIGGER card_trade_transfer AFTER UPDATE OF status ON card_trades
WHEN NEW.status = 'accepted'
BEGIN
  DELETE FROM user_favorites WHERE EXISTS (
    SELECT 1 FROM card_trade_items item WHERE item.trade_id = NEW.id
      AND item.player_id = user_favorites.player_id
      AND user_favorites.user_id = CASE item.side WHEN 'offered' THEN NEW.sender_id ELSE NEW.recipient_id END
  );
  DELETE FROM user_cards WHERE EXISTS (
    SELECT 1 FROM card_trade_items item WHERE item.trade_id = NEW.id
      AND item.player_id = user_cards.player_id
      AND user_cards.user_id = CASE item.side WHEN 'offered' THEN NEW.sender_id ELSE NEW.recipient_id END
  );
  INSERT INTO user_cards (user_id, player_id)
    SELECT CASE item.side WHEN 'offered' THEN NEW.recipient_id ELSE NEW.sender_id END, item.player_id
    FROM card_trade_items item WHERE item.trade_id = NEW.id;
END;
