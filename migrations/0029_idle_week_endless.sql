-- O infinito ficou mais difícil no meio da semana 2974: quem já pontuou nele pela régua antiga
-- volta para a onda 1 do infinito (jornada vencida, 2501, mais 1), ainda acima de quem não o abriu.
UPDATE idle_weeks SET wave = 2502 WHERE week = 2974 AND wave > 2502;
