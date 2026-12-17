-- Add Tu un es. Patch each Daugavpils translation only if the previous default still matches.
DO $release$
DECLARE
  edits jsonb := $changes$
[
  {
    "id": "49_Dinaburga",
    "path": [
      "detail",
      "en"
    ],
    "before": "Twisting flutes rise to a wave-shaped rim around a removable candle insert. Choose the wax and scent.",
    "after": "The spires and domes of Church Hill rise above two lines of the Daugava. Choose wax and scent for the removable candle."
  },
  {
    "id": "49_Dinaburga",
    "path": [
      "detail",
      "lv"
    ],
    "before": "Vītās rievas paceļas līdz viļņotai malai ap izņemamu sveci. Izvēlies vasku un aromātu.",
    "after": "Baznīcu kalna smailes un kupoli paceļas virs divām Daugavas viļņu līnijām. Izvēlies vasku un aromātu izņemamai svecei."
  },
  {
    "id": "49_Dinaburga",
    "path": [
      "detail",
      "ru"
    ],
    "before": "Витые складки поднимаются к волнистому краю вокруг сменной свечи. Выберите воск и аромат.",
    "after": "Шпили и купола Церковной горки возвышаются над двумя волнами Даугавы. Выберите воск и аромат для сменной свечи."
  },
  {
    "id": "49_Dinaburga",
    "path": [
      "detail",
      "pl"
    ],
    "before": "Spiralne żłobienia biegną ku falistej krawędzi wokół wymiennego wkładu. Wybierz wosk i zapach.",
    "after": "Wieże i kopuły Wzgórza Kościelnego wznoszą się nad falami Dźwiny. Wybierz wosk i zapach do wymiennego wkładu."
  },
  {
    "id": "49_Dinaburga",
    "path": [
      "detail",
      "uk"
    ],
    "before": "Кручені складки підіймаються до хвилястого краю навколо змінної свічки. Виберіть віск і аромат.",
    "after": "Шпилі та куполи Церковної гірки височіють над хвилями Даугави. Оберіть віск та аромат для змінної свічки."
  },
  {
    "id": "49_Dinaburga",
    "path": [
      "size"
    ],
    "before": [
      81.14,
      81.14,
      76.64
    ],
    "after": [
      81.14,
      81.26,
      76.64
    ]
  },
  {
    "id": "50_Varti",
    "path": [
      "detail",
      "en"
    ],
    "before": "A single open span echoes the arches of Daugavpils fortress. Slip a photo or postcard into the angled slot.",
    "after": "Dvinsk follows the stonework of a fortress arch. The slot holds a photograph or postcard."
  },
  {
    "id": "50_Varti",
    "path": [
      "detail",
      "lv"
    ],
    "before": "Viena atvērta arka atgādina Daugavpils cietokšņa vārtus. Ievieto foto vai pastkarti slīpajā gropē.",
    "after": "Uz cietokšņa vārtu arkas lasāms pilsētas senais nosaukums Dvinsk. Gropē ieliec foto vai pastkarti."
  },
  {
    "id": "50_Varti",
    "path": [
      "detail",
      "ru"
    ],
    "before": "Открытая арка напоминает ворота Даугавпилсской крепости. Вставьте фото или открытку в наклонный паз.",
    "after": "Надпись Dvinsk повторяет изгиб крепостной арки. Вставьте в паз фотографию или открытку."
  },
  {
    "id": "50_Varti",
    "path": [
      "detail",
      "pl"
    ],
    "before": "Otwarty łuk nawiązuje do bram twierdzy w Dyneburgu. Wsuń zdjęcie lub pocztówkę w ukośną szczelinę.",
    "after": "Napis Dvinsk biegnie wzdłuż łuku bramy twierdzy. Wsuń zdjęcie lub pocztówkę w szczelinę."
  },
  {
    "id": "50_Varti",
    "path": [
      "detail",
      "uk"
    ],
    "before": "Відкрита арка нагадує браму Даугавпілської фортеці. Вставте фото чи листівку в похилий паз.",
    "after": "Напис Dvinsk повторює вигин фортечної арки. Вставте у паз світлину чи листівку."
  },
  {
    "id": "51_Valnis",
    "path": [
      "detail",
      "en"
    ],
    "before": "Four soft folds recall the turns of the ramparts around a small hollow for rings and earrings.",
    "after": "A miniature fortress plan surrounds the Trosheen mark inside a folded dish for rings and earrings."
  },
  {
    "id": "51_Valnis",
    "path": [
      "detail",
      "lv"
    ],
    "before": "Četras mīkstas krokas ap iedobi gredzeniem un auskariem atgādina cietokšņa vaļņu līkumus.",
    "after": "Miniatūrs cietokšņa plāns ieskauj Trosheen zīmi trauciņā gredzeniem un auskariem."
  },
  {
    "id": "51_Valnis",
    "path": [
      "detail",
      "ru"
    ],
    "before": "Четыре плавные складки вокруг углубления для колец и серёг напоминают повороты крепостных валов.",
    "after": "Стилизованный план крепости окружает знак Trosheen на дне блюдца для колец и серёг."
  },
  {
    "id": "51_Valnis",
    "path": [
      "detail",
      "pl"
    ],
    "before": "Cztery miękkie fałdy wokół wgłębienia na pierścionki i kolczyki przypominają załamania wałów twierdzy.",
    "after": "Miniaturowy plan twierdzy otacza znak Trosheen w miseczce na pierścionki i kolczyki."
  },
  {
    "id": "51_Valnis",
    "path": [
      "detail",
      "uk"
    ],
    "before": "Чотири плавні складки навколо заглиблення для каблучок і сережок нагадують вигини фортечних валів.",
    "after": "Мініатюрний план фортеці оточує знак Trosheen на дні блюдця для каблучок і сережок."
  },
  {
    "id": "52_Loki",
    "path": [
      "detail",
      "en"
    ],
    "before": "A small curved rest for a house key, shaped by the bends of the Daugava.",
    "after": "A lattice bridge crosses the Daugava in a small rest for a house key."
  },
  {
    "id": "52_Loki",
    "path": [
      "detail",
      "lv"
    ],
    "before": "Neliels trauciņš mājas atslēgai ar Daugavas loku līnijām.",
    "after": "Nelielā trauciņā mājas atslēgai pār Daugavu stiepjas kopņu tilts."
  },
  {
    "id": "52_Loki",
    "path": [
      "detail",
      "ru"
    ],
    "before": "Небольшая подставка для ключа повторяет изгибы Даугавы.",
    "after": "Ферменный мост через Даугаву на небольшой подставке для ключа от дома."
  },
  {
    "id": "52_Loki",
    "path": [
      "detail",
      "pl"
    ],
    "before": "Mała tacka na klucz do domu, której kształt nawiązuje do zakoli Dźwiny.",
    "after": "Most kratownicowy nad Dźwiną na małej tacce na klucz do domu."
  },
  {
    "id": "52_Loki",
    "path": [
      "detail",
      "uk"
    ],
    "before": "Невелика підставка для ключа від дому повторює вигини Даугави.",
    "after": "Фермовий міст через Даугаву на маленькій таці для ключа від дому."
  }
]
$changes$::jsonb;
  pos integer;
  field_path text[];
  pack jsonb := $catalogue$
{
  "pieces": [
    {
      "id": "53_TuUnEs",
      "name": {
        "en": "Tu un es · Heart tray",
        "lv": "Tu un es · Sirds paplāte",
        "ru": "Tu un es · Поднос-сердце",
        "pl": "Tu un es · Taca w kształcie serca",
        "uk": "Tu un es · Таця у формі серця"
      },
      "active": true,
      "cents": 3200,
      "group": "tray",
      "detail": {
        "en": "Two fine lines cross this heart-shaped tray. The Latvian inscription Tu un es means You and me.",
        "lv": "Divas smalkas līnijas krustojas uz sirdsveida paplātes ar vārdiem “Tu un es”.",
        "ru": "На подносе в форме сердца пересекаются две тонкие линии. Tu un es по-латышски означает «Ты и я».",
        "pl": "Dwie cienkie linie przecinają się na tacy w kształcie serca. Łotewski napis Tu un es oznacza „Ty i ja”.",
        "uk": "На таці у формі серця перетинаються дві тонкі лінії. Латиський напис Tu un es означає «Ти і я»."
      },
      "size": [
        226.0,
        223.84,
        22.82
      ],
      "model": "/sets/53_TuUnEs.glb",
      "image": "/sets/53_TuUnEs.webp",
      "preview": false,
      "finishes": [],
      "waxes": [],
      "scents": [],
      "candle": false,
      "waxLevel": 0,
      "waxRadius": 0,
      "seats": [
        [
          -50,
          50
        ],
        [
          50,
          50
        ],
        [
          -43,
          -35
        ],
        [
          43,
          -35
        ]
      ],
      "deck": 7.6,
      "fits": [
        "54_Roze",
        "55_Apskaviens",
        "56_Sirsnina",
        "57_Muziba"
      ]
    },
    {
      "id": "54_Roze",
      "name": {
        "en": "Roze · Petal candle",
        "lv": "Roze · Ziedlapu svece",
        "ru": "Roze · Свеча с лепестками",
        "pl": "Roze · Świeca z płatkami róży",
        "uk": "Roze · Свічка з пелюстками"
      },
      "active": true,
      "cents": 2400,
      "group": "light",
      "detail": {
        "en": "Twisted rose petals curl around a removable candle. Choose a wax and fragrance for your Valentine.",
        "lv": "Vītas rožu ziedlapas ieskauj izņemamu sveci. Izvēlies vasku un aromātu Valentīndienas dāvanai.",
        "ru": "Складки лепестков розы обрамляют сменную свечу. Выберите воск и аромат для подарка ко Дню влюблённых.",
        "pl": "Płatki róży otulają wymienny wkład. Wybierz wosk i zapach na walentynki.",
        "uk": "Пелюстки троянди огортають змінну свічку. Виберіть віск і аромат для подарунка на День закоханих."
      },
      "size": [
        80.65,
        80.25,
        76.77
      ],
      "model": "/sets/54_Roze.glb",
      "image": "/sets/54_Roze.webp",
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
      "id": "55_Apskaviens",
      "name": {
        "en": "Apskāviens · Photo holder",
        "lv": "Apskāviens · Fotogrāfiju turētājs",
        "ru": "Apskāviens · Подставка для фото",
        "pl": "Apskāviens · Stojak na zdjęcie",
        "uk": "Apskāviens · Підставка для фото"
      },
      "active": true,
      "cents": 1400,
      "group": "desk",
      "detail": {
        "en": "Two faces meet above a small heart. The slanted slot holds a photograph or a love note.",
        "lv": "Divas sejas satiekas virs mazas sirds. Slīpajā gropē ieliec foto vai mīlestības vēstulīti.",
        "ru": "Два лица склонились над сердечком. В наклонный паз можно вставить фото или любовную записку.",
        "pl": "Dwie twarze spotykają się nad serduszkiem. Wsuń zdjęcie lub liścik miłosny w ukośną szczelinę.",
        "uk": "Два обличчя схилилися над сердечком. Вставте в похилий паз фото чи любовну записку."
      },
      "size": [
        74.19,
        30.76,
        59.03
      ],
      "model": "/sets/55_Apskaviens.glb",
      "image": "/sets/55_Apskaviens.webp",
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
      "id": "56_Sirsnina",
      "name": {
        "en": "Sirsniņa · Ring dish",
        "lv": "Sirsniņa · Gredzenu trauciņš",
        "ru": "Sirsniņa · Блюдце для колец",
        "pl": "Sirsniņa · Miseczka na pierścionki",
        "uk": "Sirsniņa · Блюдце для каблучок"
      },
      "active": true,
      "cents": 1200,
      "group": "gift",
      "detail": {
        "en": "A soft heart with a rising edge for a favourite ring or earrings.",
        "lv": "Sirds ar viegli paceltu maliņu mīļākajam gredzenam vai auskariem.",
        "ru": "Сердечко с плавно приподнятым краем для любимого кольца или серёг.",
        "pl": "Serce z lekko uniesionym brzegiem na ulubiony pierścionek lub kolczyki.",
        "uk": "Сердечко з плавно піднятим краєм для улюбленої каблучки чи сережок."
      },
      "size": [
        70.0,
        69.95,
        28.2
      ],
      "model": "/sets/56_Sirsnina.glb",
      "image": "/sets/56_Sirsnina.webp",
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
      "id": "57_Muziba",
      "name": {
        "en": "Mūžība · Twin keepsake dish",
        "lv": "Mūžība · Dubultais rotu trauciņš",
        "ru": "Mūžība · Двойная подставка для украшений",
        "pl": "Mūžība · Podwójna tacka na biżuterię",
        "uk": "Mūžība · Подвійна таця для прикрас"
      },
      "active": true,
      "cents": 1000,
      "group": "home",
      "detail": {
        "en": "Two round hollows share one infinity-shaped outline. A heart marks one side and the Trosheen monogram marks the other.",
        "lv": "Divi apaļi iedobumi veido bezgalības zīmi. Vienā pusē ir sirds, otrā – Trosheen monogramma.",
        "ru": "Две выемки образуют знак бесконечности. В одной — сердце, в другой — монограмма Trosheen.",
        "pl": "Dwa wgłębienia tworzą znak nieskończoności. W jednym jest serce, w drugim monogram Trosheen.",
        "uk": "Два заглиблення утворюють знак нескінченності. В одному серце, в іншому монограма Trosheen."
      },
      "size": [
        80.0,
        43.61,
        16.4
      ],
      "model": "/sets/57_Muziba.glb",
      "image": "/sets/57_Muziba.webp",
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
      "id": "valentine",
      "name": {
        "en": "Tu un es · Valentine’s Day",
        "lv": "Tu un es · Valentīndiena",
        "ru": "Tu un es · День влюблённых",
        "pl": "Tu un es · Walentynki",
        "uk": "Tu un es · День закоханих"
      },
      "image": "/sets/valentine.webp",
      "active": true,
      "lines": [
        {
          "piece": "53_TuUnEs",
          "finish": "natural-white"
        },
        {
          "piece": "54_Roze",
          "finish": "pink",
          "wax": "soy",
          "scent": "none"
        },
        {
          "piece": "55_Apskaviens",
          "finish": "natural-white"
        },
        {
          "piece": "56_Sirsnina",
          "finish": "natural-white"
        },
        {
          "piece": "57_Muziba",
          "finish": "pink"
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
  FOR item IN SELECT value FROM jsonb_array_elements(edits) LOOP
    SELECT ord-1 INTO pos FROM jsonb_array_elements(doc->'pieces') WITH ORDINALITY AS p(piece,ord)
      WHERE piece->>'id'=item->>'id';
    IF pos IS NULL THEN CONTINUE; END IF;
    field_path := ARRAY['pieces',pos::text] || ARRAY(SELECT jsonb_array_elements_text(item->'path'));
    IF (doc #> field_path) = (item->'before') THEN
      doc := jsonb_set(doc, field_path, item->'after', false);
    END IF;
  END LOOP;
  FOREACH bucket IN ARRAY ARRAY['pieces','presets'] LOOP
    FOR item IN SELECT value FROM jsonb_array_elements(pack->bucket) LOOP
      IF EXISTS (SELECT 1 FROM jsonb_array_elements(doc->bucket) AS old
                 WHERE old->>'id'=item->>'id') THEN CONTINUE; END IF;
      IF jsonb_array_length(doc->bucket) >= (CASE WHEN bucket='pieces' THEN 300 ELSE 24 END) THEN
        RAISE EXCEPTION 'Tu un es requires room in the set studio % list', bucket;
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
