-- Extend the current admin document. Existing prices, visibility and order win.
DO $release$
DECLARE
  pack jsonb := $catalogue$
{
  "pieces": [
    {
      "id": "48_Daugavpils",
      "name": {
        "en": "Daugavpils · Three names tray",
        "lv": "Daugavpils · Paplāte Trīs vārdi",
        "ru": "Даугавпилс · Поднос Три имени",
        "pl": "Dyneburg · Taca Trzy nazwy",
        "uk": "Даугавпілс · Таця Три назви"
      },
      "active": true,
      "cents": 3200,
      "group": "tray",
      "detail": {
        "en": "Three names for one city. Fine currents wind between four places inside a rim shaped by the banks of the Daugava.",
        "lv": "Viena pilsēta, trīs vārdi. Starp četriem priekšmetiem vijas smalkas straumes, bet paplātes mala atkārto Daugavas krastu līnijas.",
        "ru": "Один город, три имени. Между четырьмя предметами бегут тонкие струи воды, а край подноса повторяет изгибы берегов Даугавы.",
        "pl": "Trzy nazwy jednego miasta. Między czterema miejscami płyną delikatne strugi, a brzeg tacy nawiązuje do zakoli Dźwiny.",
        "uk": "Одне місто, три назви. Між чотирма предметами в’ються тонкі струмені, а край таці повторює вигини берегів Даугави."
      },
      "size": [
        224.0,
        222.0,
        23.63
      ],
      "model": "/sets/48_Daugavpils.glb",
      "image": "/sets/48_Daugavpils.webp",
      "preview": false,
      "finishes": [],
      "waxes": [],
      "scents": [],
      "candle": false,
      "waxLevel": 0,
      "waxRadius": 0,
      "seats": [
        [
          -46,
          44
        ],
        [
          46,
          44
        ],
        [
          -46,
          -41
        ],
        [
          46,
          -41
        ]
      ],
      "deck": 7.6,
      "fits": [
        "49_Dinaburga",
        "50_Varti",
        "51_Valnis",
        "52_Loki"
      ]
    },
    {
      "id": "49_Dinaburga",
      "name": {
        "en": "Dinaburga · Fluted candle",
        "lv": "Dinaburga · Rievota svece",
        "ru": "Динабург · Свеча в рельефном корпусе",
        "pl": "Dinaburga · Żłobiona świeca",
        "uk": "Дінабург · Свічка в рельєфному корпусі"
      },
      "active": true,
      "cents": 2400,
      "group": "light",
      "detail": {
        "en": "Twisting flutes rise to a wave-shaped rim around a removable candle insert. Choose the wax and scent.",
        "lv": "Vītās rievas paceļas līdz viļņotai malai ap izņemamu sveci. Izvēlies vasku un aromātu.",
        "ru": "Витые складки поднимаются к волнистому краю вокруг сменной свечи. Выберите воск и аромат.",
        "pl": "Spiralne żłobienia biegną ku falistej krawędzi wokół wymiennego wkładu. Wybierz wosk i zapach.",
        "uk": "Кручені складки підіймаються до хвилястого краю навколо змінної свічки. Виберіть віск і аромат."
      },
      "size": [
        81.14,
        81.14,
        76.64
      ],
      "model": "/sets/49_Dinaburga.glb",
      "image": "/sets/49_Dinaburga.webp",
      "preview": false,
      "finishes": [],
      "waxes": [],
      "scents": [],
      "candle": true,
      "waxLevel": 56.55,
      "waxRadius": 26.4,
      "seats": [],
      "deck": 0,
      "fits": []
    },
    {
      "id": "50_Varti",
      "name": {
        "en": "Vārti · Photo arch",
        "lv": "Vārti · Foto arka",
        "ru": "Vārti · Арка для фото",
        "pl": "Vārti · Łuk na zdjęcie",
        "uk": "Vārti · Арка для фото"
      },
      "active": true,
      "cents": 1400,
      "group": "desk",
      "detail": {
        "en": "A single open span echoes the arches of Daugavpils fortress. Slip a photo or postcard into the angled slot.",
        "lv": "Viena atvērta arka atgādina Daugavpils cietokšņa vārtus. Ievieto foto vai pastkarti slīpajā gropē.",
        "ru": "Открытая арка напоминает ворота Даугавпилсской крепости. Вставьте фото или открытку в наклонный паз.",
        "pl": "Otwarty łuk nawiązuje do bram twierdzy w Dyneburgu. Wsuń zdjęcie lub pocztówkę w ukośną szczelinę.",
        "uk": "Відкрита арка нагадує браму Даугавпілської фортеці. Вставте фото чи листівку в похилий паз."
      },
      "size": [
        77.0,
        34.8,
        62.4
      ],
      "model": "/sets/50_Varti.glb",
      "image": "/sets/50_Varti.webp",
      "preview": false,
      "finishes": [],
      "waxes": [],
      "scents": [],
      "candle": false,
      "waxLevel": 0,
      "waxRadius": 0,
      "seats": [],
      "deck": 0,
      "fits": []
    },
    {
      "id": "51_Valnis",
      "name": {
        "en": "Valnis · Ring dish",
        "lv": "Valnis · Gredzenu trauciņš",
        "ru": "Valnis · Блюдце для колец",
        "pl": "Valnis · Miseczka na pierścionki",
        "uk": "Valnis · Блюдце для каблучок"
      },
      "active": true,
      "cents": 1200,
      "group": "gift",
      "detail": {
        "en": "Four soft folds recall the turns of the ramparts around a small hollow for rings and earrings.",
        "lv": "Četras mīkstas krokas ap iedobi gredzeniem un auskariem atgādina cietokšņa vaļņu līkumus.",
        "ru": "Четыре плавные складки вокруг углубления для колец и серёг напоминают повороты крепостных валов.",
        "pl": "Cztery miękkie fałdy wokół wgłębienia na pierścionki i kolczyki przypominają załamania wałów twierdzy.",
        "uk": "Чотири плавні складки навколо заглиблення для каблучок і сережок нагадують вигини фортечних валів."
      },
      "size": [
        73.37,
        73.37,
        27.0
      ],
      "model": "/sets/51_Valnis.glb",
      "image": "/sets/51_Valnis.webp",
      "preview": false,
      "finishes": [],
      "waxes": [],
      "scents": [],
      "candle": false,
      "waxLevel": 0,
      "waxRadius": 0,
      "seats": [],
      "deck": 0,
      "fits": []
    },
    {
      "id": "52_Loki",
      "name": {
        "en": "Loki · Key rest",
        "lv": "Loki · Atslēgu trauciņš",
        "ru": "Loki · Подставка для ключей",
        "pl": "Loki · Tacka na klucze",
        "uk": "Loki · Таця для ключів"
      },
      "active": true,
      "cents": 1000,
      "group": "home",
      "detail": {
        "en": "A small curved rest for a house key, shaped by the bends of the Daugava.",
        "lv": "Neliels trauciņš mājas atslēgai ar Daugavas loku līnijām.",
        "ru": "Небольшая подставка для ключа повторяет изгибы Даугавы.",
        "pl": "Mała tacka na klucz do domu, której kształt nawiązuje do zakoli Dźwiny.",
        "uk": "Невелика підставка для ключа від дому повторює вигини Даугави."
      },
      "size": [
        84.0,
        51.65,
        33.31
      ],
      "model": "/sets/52_Loki.glb",
      "image": "/sets/52_Loki.webp",
      "preview": false,
      "finishes": [],
      "waxes": [],
      "scents": [],
      "candle": false,
      "waxLevel": 0,
      "waxRadius": 0,
      "seats": [],
      "deck": 0,
      "fits": []
    }
  ],
  "presets": [
    {
      "id": "daugavpils",
      "name": {
        "en": "Daugavpils · One river, three names",
        "lv": "Daugavpils · Viena upe, trīs vārdi",
        "ru": "Даугавпилс · Одна река, три имени",
        "pl": "Dyneburg · Jedna rzeka, trzy nazwy",
        "uk": "Даугавпілс · Одна ріка, три назви"
      },
      "image": "/sets/daugavpils.webp",
      "active": true,
      "lines": [
        {
          "piece": "48_Daugavpils",
          "finish": "natural-white"
        },
        {
          "piece": "49_Dinaburga",
          "finish": "natural-white",
          "wax": "soy",
          "scent": "none"
        },
        {
          "piece": "50_Varti",
          "finish": "black"
        },
        {
          "piece": "51_Valnis",
          "finish": "black"
        },
        {
          "piece": "52_Loki",
          "finish": "natural-white"
        }
      ]
    }
  ]
}
$catalogue$::jsonb;
  doc jsonb;
  original jsonb;
  item jsonb;
  bucket text;
BEGIN
  SELECT value INTO STRICT doc FROM set_studio WHERE key='balticReliefStudio' FOR UPDATE;
  original := doc;
  FOREACH bucket IN ARRAY ARRAY['pieces','presets'] LOOP
    FOR item IN SELECT value FROM jsonb_array_elements(pack->bucket) LOOP
      IF EXISTS (SELECT 1 FROM jsonb_array_elements(doc->bucket) AS old
                 WHERE old->>'id'=item->>'id') THEN CONTINUE; END IF;
      IF jsonb_array_length(doc->bucket) >= (CASE WHEN bucket='pieces' THEN 300 ELSE 24 END) THEN
        RAISE EXCEPTION 'Daugavpils requires room in the set studio % list', bucket;
      END IF;
      IF bucket='pieces' AND (
          NOT (doc->'finishes' @> '[{"active":true}]'::jsonb) OR
          (item->>'candle'='true' AND (
             NOT (doc->'waxes' @> '[{"active":true}]'::jsonb) OR
             NOT (doc->'scents' @> '[{"active":true}]'::jsonb)))) THEN
        item := item || '{"active":false}'::jsonb;
      END IF;
      doc := jsonb_set(doc, ARRAY[bucket], (doc->bucket) || jsonb_build_array(item));
    END LOOP;
  END LOOP;
  IF doc IS DISTINCT FROM original THEN
    UPDATE set_studio
    SET value = doc || jsonb_build_object('revision', (doc->>'revision')::int + 1), updated_at=now()
    WHERE key='balticReliefStudio';
  END IF;
END
$release$;
