-- Cards Game: o saldo de ganhos que o servidor guarda de cada pessoa (JSON, src/lib/idle/fair.ts). Só o tempo recarrega,
-- então gravar muitas vezes seguidas não rende nada. NULL (saves de antes dele) vale saldo cheio.
ALTER TABLE idle_saves ADD COLUMN purse_json TEXT;
