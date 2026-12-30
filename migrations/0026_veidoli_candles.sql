-- Refresh the workshop portrait in place, and append the finger candle once.
-- Keep prices, publication settings, custom artwork and translations intact.
DO $release$
DECLARE
  old_face jsonb := $old${
  "name": {
    "en": "Plīvurs · Veiled portrait",
    "lv": "Plīvurs · Portrets ar plīvuru",
    "ru": "Plīvurs · Портрет в вуали",
    "pl": "Plīvurs · Portret w welonie",
    "uk": "Plīvurs · Портрет у вуалі"
  },
  "detail": {
    "en": "A raised fold sweeps from the chin to the rim. The opening dips beside the nose to reveal the inside of the bowl.",
    "lv": "Reljefa kroka stiepjas no zoda līdz augšmalai. Līdzās degunam mala nolaižas, atklājot trauka iekšpusi.",
    "ru": "Рельефная складка идёт от подбородка к краю чаши. У переносицы край опускается, открывая внутреннюю часть сосуда.",
    "pl": "Wypukła fałda biegnie od brody aż po brzeg. Przy nosie krawędź opada, odsłaniając wnętrze misy.",
    "uk": "Рельєфна складка простягається від підборіддя до краю чаші. Біля перенісся край опускається, відкриваючи внутрішню частину посудини."
  },
  "group": "home",
  "candle": false,
  "waxLevel": 0,
  "waxRadius": 0
}$old$::jsonb;
  face jsonb := $face${
  "name": {
    "en": "Plīvurs · Portrait candle",
    "lv": "Plīvurs · Svece ar sejas reljefu",
    "ru": "Plīvurs · Свеча с рельефным лицом",
    "pl": "Plīvurs · Świeca z reliefem twarzy",
    "uk": "Plīvurs · Свічка з рельєфним обличчям"
  },
  "detail": {
    "en": "A fold curves from the chin past a closed eye. The rim dips over the other cheek, revealing the wax and wooden wick.",
    "lv": "No zoda gar aizvērtu aci vijas kroka. Virs otra vaiga mala nolaižas, atsedzot vasku un koka dakti.",
    "ru": "Складка поднимается от подбородка к закрытому глазу. Над другой щекой край опускается, открывая воск и деревянный фитиль.",
    "pl": "Fałda biegnie od brody wzdłuż zamkniętego oka. Nad drugim policzkiem brzeg opada, odsłaniając wosk i drewniany knot.",
    "uk": "Складка здіймається від підборіддя до заплющеного ока. Над другою щокою край опускається, відкриваючи віск і дерев’яний ґніт."
  },
  "group": "light",
  "candle": true,
  "waxLevel": 39,
  "waxRadius": 33.6
}$face$::jsonb;
  fingers jsonb := $fingers${
  "id": "82_Skaviens",
  "name": {
    "en": "Skāviens · Candle in cupped hands",
    "lv": "Skāviens · Svece plaukstās",
    "ru": "Skāviens · Свеча в ладонях",
    "pl": "Skāviens · Świeca w dłoniach",
    "uk": "Skāviens · Свічка в долонях"
  },
  "active": true,
  "cents": 0,
  "group": "light",
  "collection": "Veidoli",
  "detail": {
    "en": "Ten fingers cup the candle. They rise from a rounded base, each fingertip finishing at a different height around the wooden wick.",
    "lv": "Desmit pirksti ieskauj sveci. Tie paceļas no noapaļotas pamatnes un dažādā augstumā veido malu ap koka dakti.",
    "ru": "Десять пальцев обхватывают свечу. От округлого основания они поднимаются на разную высоту вокруг деревянного фитиля.",
    "pl": "Dziesięć palców otula świecę. Wyrastają z zaokrąglonej podstawy i na różnej wysokości tworzą brzeg wokół drewnianego knota.",
    "uk": "Десять пальців обіймають свічку. Від округлої основи вони здіймаються на різну висоту навколо дерев’яного ґнота."
  },
  "size": [
    88.31,
    88.27,
    113.99
  ],
  "model": "/sets/82_Skaviens.glb",
  "image": "/sets/82_Skaviens.webp",
  "preview": true,
  "finishes": [],
  "waxes": [],
  "scents": [],
  "candle": true,
  "waxLevel": 78,
  "waxRadius": 20.25,
  "seats": [],
  "deck": 0,
  "fits": []
}$fingers$::jsonb;
  doc jsonb;
  items jsonb := '[]'::jsonb;
  piece jsonb;
  field text;
  lang text;
  found_fingers boolean := false;
BEGIN
  SELECT value INTO STRICT doc FROM set_studio WHERE key='balticReliefStudio' FOR UPDATE;
  FOR piece IN SELECT value FROM jsonb_array_elements(doc->'pieces') LOOP
    IF piece->>'id'=fingers->>'id' THEN
      found_fingers := true;
    ELSIF piece->>'id'='76_Plivurs' AND piece->>'model'='/sets/76_Plivurs.glb'
          AND piece->>'preview'='true' THEN
      -- Treat the three fill fields as a unit. Do not mix in custom measurements.
      IF piece->'candle'=old_face->'candle' AND piece->'waxLevel'=old_face->'waxLevel'
          AND piece->'waxRadius'=old_face->'waxRadius' THEN
        FOREACH field IN ARRAY ARRAY['candle','waxLevel','waxRadius','group'] LOOP
          IF piece->field=old_face->field THEN
            piece := jsonb_set(piece, ARRAY[field], face->field);
          END IF;
        END LOOP;
        FOREACH field IN ARRAY ARRAY['name','detail'] LOOP
          FOR lang IN SELECT jsonb_object_keys(face->field) LOOP
            IF piece #> ARRAY[field,lang] = old_face #> ARRAY[field,lang] THEN
              piece := jsonb_set(piece, ARRAY[field,lang], face #> ARRAY[field,lang]);
            END IF;
          END LOOP;
        END LOOP;
      END IF;
    END IF;
    items := items || jsonb_build_array(piece);
  END LOOP;
  IF NOT found_fingers THEN
    IF jsonb_array_length(items) >= 300 THEN
      RAISE EXCEPTION 'Skāviens would exceed the 300-piece studio limit';
    END IF;
    items := items || jsonb_build_array(fingers);
  END IF;
  IF items IS DISTINCT FROM doc->'pieces' THEN
    UPDATE set_studio
    SET value = doc || jsonb_build_object('pieces',items,'revision',(doc->>'revision')::int+1),
        updated_at = now()
    WHERE key='balticReliefStudio';
  END IF;
END
$release$;
