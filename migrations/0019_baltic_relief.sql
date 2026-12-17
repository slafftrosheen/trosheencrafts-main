-- Initial catalogue. Preserve all subsequent admin edits.
INSERT INTO set_studio(key,value) VALUES ('balticReliefStudio',
'{
  "revision": 0,
  "enabled": true,
  "promote": true,
  "min": 1,
  "max": 6,
  "title": {
    "en": "Build your set",
    "lv": "Izveido savu komplektu",
    "ru": "Соберите свой набор",
    "pl": "Stwórz swój zestaw",
    "uk": "Складіть свій набір"
  },
  "intro": {
    "en": "Start with a studio selection or choose each piece yourself. Turn the set in 3D and give every piece its own finish.",
    "lv": "Sāc ar darbnīcas izlasi vai izvēlies katru priekšmetu pats. Apskati komplektu 3D un izvēlies katram savu apdari.",
    "ru": "Начните с подборки мастерской или выберите изделия сами. Вращайте набор в 3D и подберите отделку для каждого предмета.",
    "pl": "Zacznij od propozycji pracowni lub wybierz elementy samodzielnie. Obracaj zestaw w 3D i dobierz wykończenie każdego elementu.",
    "uk": "Почніть із добірки майстерні або виберіть вироби самі. Обертайте набір у 3D й доберіть оздоблення для кожного виробу."
  },
  "info": {
    "en": "Hand-cast in Daugavpils. Colours and veins vary with each pour. Dimensions refer to the cast body. Only the listed pieces are included. Trays and holders are separate. Select wax and scent for filled candles. Wipe with a soft cloth.",
    "lv": "Liets ar rokām Daugavpilī. Toņi un dzīslojums katrā lējumā atšķiras. Izmēri norādīti lietajam korpusam. Komplektā ir tikai uzskaitītie priekšmeti. Paplātes un svečturi jāizvēlas atsevišķi. Svecēm izvēlies vasku un aromātu. Kopšanai izmanto mīkstu drānu.",
    "ru": "Ручное литьё в Даугавпилсе. Оттенки и прожилки уникальны. Указаны размеры литой части. В комплект входят только перечисленные изделия. Подносы и подсвечники выбираются отдельно. Для свечей выберите воск и аромат. Протирайте мягкой тканью.",
    "pl": "Ręcznie odlewane w Dyneburgu. Odcienie i żyłki są unikalne. Wymiary dotyczą odlewu. Zestaw obejmuje tylko wymienione elementy. Tace i świeczniki wybiera się osobno. Do świec dobierz wosk i zapach. Przecieraj miękką ściereczką.",
    "uk": "Ручне лиття в Даугавпілсі. Відтінки й прожилки унікальні. Вказано розміри литої частини. До набору входять лише перелічені вироби. Таці та свічники вибираються окремо. Для свічок виберіть віск і аромат. Протирайте м’якою тканиною."
  },
  "finishes": [
    {
      "id": "natural-white",
      "name": {
        "en": "Natural white",
        "lv": "Dabīgi balts",
        "ru": "Молочный",
        "pl": "Naturalna biel",
        "uk": "Молочний"
      },
      "active": true,
      "cents": 0,
      "color": "#e6dfd1",
      "accent": "#ffffff",
      "texture": "plain"
    },
    {
      "id": "malachite",
      "name": {
        "en": "Malachite",
        "lv": "Malahīts",
        "ru": "Малахит",
        "pl": "Malachit",
        "uk": "Малахіт"
      },
      "active": true,
      "cents": 0,
      "color": "#198361",
      "accent": "#ffffff",
      "texture": "plain"
    },
    {
      "id": "terracotta",
      "name": {
        "en": "Terracotta",
        "lv": "Terakota",
        "ru": "Терракота",
        "pl": "Terakota",
        "uk": "Теракота"
      },
      "active": true,
      "cents": 0,
      "color": "#b95939",
      "accent": "#ffffff",
      "texture": "plain"
    },
    {
      "id": "blue",
      "name": {
        "en": "Baltic blue",
        "lv": "Baltijas zils",
        "ru": "Балтийский синий",
        "pl": "Bałtycki błękit",
        "uk": "Балтійський синій"
      },
      "active": true,
      "cents": 0,
      "color": "#436f9a",
      "accent": "#ffffff",
      "texture": "plain"
    },
    {
      "id": "pink",
      "name": {
        "en": "Rose",
        "lv": "Rozā",
        "ru": "Розовый",
        "pl": "Róż",
        "uk": "Рожевий"
      },
      "active": true,
      "cents": 0,
      "color": "#d89091",
      "accent": "#ffffff",
      "texture": "plain"
    },
    {
      "id": "black",
      "name": {
        "en": "Black",
        "lv": "Melns",
        "ru": "Чёрный",
        "pl": "Czerń",
        "uk": "Чорний"
      },
      "active": true,
      "cents": 0,
      "color": "#343336",
      "accent": "#ffffff",
      "texture": "plain"
    },
    {
      "id": "champagne",
      "name": {
        "en": "Ivory & champagne",
        "lv": "Ziloņkauls un šampanietis",
        "ru": "Слоновая кость и шампань",
        "pl": "Kość słoniowa i szampan",
        "uk": "Слонова кістка й шампань"
      },
      "active": true,
      "cents": 300,
      "color": "#f6f2e9",
      "accent": "#b79b70",
      "texture": "champagne"
    },
    {
      "id": "silver",
      "name": {
        "en": "Black & silver",
        "lv": "Melns un sudrabs",
        "ru": "Чёрный с серебром",
        "pl": "Czerń i srebro",
        "uk": "Чорний зі сріблом"
      },
      "active": true,
      "cents": 300,
      "color": "#161923",
      "accent": "#dadde3",
      "texture": "silver"
    },
    {
      "id": "gold",
      "name": {
        "en": "Black & gold",
        "lv": "Melns un zelts",
        "ru": "Чёрный с золотом",
        "pl": "Czerń i złoto",
        "uk": "Чорний із золотом"
      },
      "active": true,
      "cents": 300,
      "color": "#14151c",
      "accent": "#e9bb69",
      "texture": "gold"
    }
  ],
  "waxes": [
    {
      "id": "soy",
      "name": {
        "en": "Soy wax",
        "lv": "Sojas vasks",
        "ru": "Соевый воск",
        "pl": "Wosk sojowy",
        "uk": "Соєвий віск"
      },
      "active": true,
      "cents": 0,
      "color": "#fff7dd"
    },
    {
      "id": "bee",
      "name": {
        "en": "Beeswax",
        "lv": "Bišu vasks",
        "ru": "Пчелиный воск",
        "pl": "Wosk pszczeli",
        "uk": "Бджолиний віск"
      },
      "active": true,
      "cents": 400,
      "color": "#eeb74f"
    }
  ],
  "scents": [
    {
      "id": "none",
      "name": {
        "en": "Unscented",
        "lv": "Bez aromāta",
        "ru": "Без аромата",
        "pl": "Bez zapachu",
        "uk": "Без аромату"
      },
      "active": true,
      "cents": 0
    },
    {
      "id": "pine",
      "name": {
        "en": "Pine",
        "lv": "Priede",
        "ru": "Сосна",
        "pl": "Sosna",
        "uk": "Сосна"
      },
      "active": true,
      "cents": 200
    },
    {
      "id": "lavender",
      "name": {
        "en": "Lavender",
        "lv": "Lavanda",
        "ru": "Лаванда",
        "pl": "Lawenda",
        "uk": "Лаванда"
      },
      "active": true,
      "cents": 200
    }
  ],
  "pieces": [
    {
      "id": "34_Kolonna_Classic",
      "name": {
        "en": "Kolonna · Classic",
        "lv": "Kolonna · Classic",
        "ru": "Kolonna · Classic",
        "pl": "Kolonna · Classic",
        "uk": "Kolonna · Classic"
      },
      "active": true,
      "cents": 1600,
      "group": "light",
      "detail": {
        "en": "Cast vessel with your choice of wax and scent",
        "lv": "Liets trauks ar jūsu izvēlētu vasku un aromātu",
        "ru": "Литая свечная чаша с воском и ароматом на выбор",
        "pl": "Odlewane naczynie z wybranym woskiem i zapachem",
        "uk": "Лита чаша з воском та ароматом на вибір"
      },
      "size": [
        92.03,
        92.59,
        70
      ],
      "model": "/sets/34_Kolonna_Classic.glb",
      "image": "/sets/34_Kolonna_Classic.webp",
      "preview": false,
      "finishes": [],
      "waxes": [],
      "scents": [],
      "candle": true,
      "waxLevel": 60,
      "waxRadius": 30.9,
      "seats": [],
      "deck": 0,
      "fits": []
    },
    {
      "id": "21_Skaldne_Modern",
      "name": {
        "en": "Skaldne · Modern",
        "lv": "Skaldne · Modern",
        "ru": "Skaldne · Modern",
        "pl": "Skaldne · Modern",
        "uk": "Skaldne · Modern"
      },
      "active": true,
      "cents": 1600,
      "group": "light",
      "detail": {
        "en": "Cast vessel with your choice of wax and scent",
        "lv": "Liets trauks ar jūsu izvēlētu vasku un aromātu",
        "ru": "Литая свечная чаша с воском и ароматом на выбор",
        "pl": "Odlewane naczynie z wybranym woskiem i zapachem",
        "uk": "Лита чаша з воском та ароматом на вибір"
      },
      "size": [
        106.53,
        113.42,
        71
      ],
      "model": "/sets/21_Skaldne_Modern.glb",
      "image": "/sets/21_Skaldne_Modern.webp",
      "preview": false,
      "finishes": [],
      "waxes": [],
      "scents": [],
      "candle": true,
      "waxLevel": 60,
      "waxRadius": 32.1,
      "seats": [],
      "deck": 0,
      "fits": []
    },
    {
      "id": "11_Ausma_Classic",
      "name": {
        "en": "Ausma · Classic",
        "lv": "Ausma · Classic",
        "ru": "Ausma · Classic",
        "pl": "Ausma · Classic",
        "uk": "Ausma · Classic"
      },
      "active": true,
      "cents": 1100,
      "group": "light",
      "detail": {
        "en": "Fluted tealight holder · candle sold separately",
        "lv": "Rievots tējas sveces turētājs bez sveces",
        "ru": "Рельефный подсвечник без свечи",
        "pl": "Żłobiony świecznik bez świeczki",
        "uk": "Рельєфний свічник без свічки"
      },
      "size": [
        83.81,
        80.76,
        43
      ],
      "model": "/sets/11_Ausma_Classic.glb",
      "image": "/sets/11_Ausma_Classic.webp",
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
      "id": "11_Ausma_Modern",
      "name": {
        "en": "Ausma · Modern",
        "lv": "Ausma · Modern",
        "ru": "Ausma · Modern",
        "pl": "Ausma · Modern",
        "uk": "Ausma · Modern"
      },
      "active": true,
      "cents": 1100,
      "group": "light",
      "detail": {
        "en": "Fluted tealight holder · candle sold separately",
        "lv": "Rievots tējas sveces turētājs bez sveces",
        "ru": "Рельефный подсвечник без свечи",
        "pl": "Żłobiony świecznik bez świeczki",
        "uk": "Рельєфний свічник без свічки"
      },
      "size": [
        86.58,
        86.6,
        42.7
      ],
      "model": "/sets/11_Ausma_Modern.glb",
      "image": "/sets/11_Ausma_Modern.webp",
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
      "id": "12_Kapa_Classic",
      "name": {
        "en": "Kāpa · Classic",
        "lv": "Kāpa · Classic",
        "ru": "Kāpa · Classic",
        "pl": "Kāpa · Classic",
        "uk": "Kāpa · Classic"
      },
      "active": true,
      "cents": 1000,
      "group": "light",
      "detail": {
        "en": "Low tealight holder · candle sold separately",
        "lv": "Zems tējas sveces turētājs bez sveces",
        "ru": "Низкий подсвечник без свечи",
        "pl": "Niski świecznik bez świeczki",
        "uk": "Низький свічник без свічки"
      },
      "size": [
        107.57,
        90.98,
        29.61
      ],
      "model": "/sets/12_Kapa_Classic.glb",
      "image": "/sets/12_Kapa_Classic.webp",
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
      "id": "12_Kapa_Modern",
      "name": {
        "en": "Kāpa · Modern",
        "lv": "Kāpa · Modern",
        "ru": "Kāpa · Modern",
        "pl": "Kāpa · Modern",
        "uk": "Kāpa · Modern"
      },
      "active": true,
      "cents": 1000,
      "group": "light",
      "detail": {
        "en": "Low tealight holder · candle sold separately",
        "lv": "Zems tējas sveces turētājs bez sveces",
        "ru": "Низкий подсвечник без свечи",
        "pl": "Niski świecznik bez świeczki",
        "uk": "Низький свічник без свічки"
      },
      "size": [
        112.55,
        94.6,
        27.65
      ],
      "model": "/sets/12_Kapa_Modern.glb",
      "image": "/sets/12_Kapa_Modern.webp",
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
      "id": "39_Rita_Classic",
      "name": {
        "en": "Rīta · Classic",
        "lv": "Rīta · Classic",
        "ru": "Rīta · Classic",
        "pl": "Rīta · Classic",
        "uk": "Rīta · Classic"
      },
      "active": true,
      "cents": 4800,
      "group": "light",
      "detail": {
        "en": "Table lamp study · unpowered prototype",
        "lv": "Galda lampas makets bez elektrības",
        "ru": "Макет настольной лампы без подключения",
        "pl": "Prototyp lampy stołowej bez zasilania",
        "uk": "Макет настільної лампи без живлення"
      },
      "size": [
        132,
        132.13,
        154
      ],
      "model": "/sets/39_Rita_Classic.glb",
      "image": "/sets/39_Rita_Classic.webp",
      "preview": true,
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
      "id": "40_Prizma_Modern",
      "name": {
        "en": "Prizma · Modern",
        "lv": "Prizma · Modern",
        "ru": "Prizma · Modern",
        "pl": "Prizma · Modern",
        "uk": "Prizma · Modern"
      },
      "active": true,
      "cents": 4800,
      "group": "light",
      "detail": {
        "en": "Table lamp study · unpowered prototype",
        "lv": "Galda lampas makets bez elektrības",
        "ru": "Макет настольной лампы без подключения",
        "pl": "Prototyp lampy stołowej bez zasilania",
        "uk": "Макет настільної лампи без живлення"
      },
      "size": [
        140.33,
        137.94,
        128
      ],
      "model": "/sets/40_Prizma_Modern.glb",
      "image": "/sets/40_Prizma_Modern.webp",
      "preview": true,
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
      "id": "35_Trilis_Classic",
      "name": {
        "en": "Trīlis · Classic",
        "lv": "Trīlis · Classic",
        "ru": "Trīlis · Classic",
        "pl": "Trīlis · Classic",
        "uk": "Trīlis · Classic"
      },
      "active": true,
      "cents": 2600,
      "group": "tray",
      "detail": {
        "en": "Tray for three matching Ausma holders",
        "lv": "Paplāte trim atbilstošiem Ausma svečturiem",
        "ru": "Поднос для трёх подсвечников Ausma той же серии",
        "pl": "Taca na trzy świeczniki Ausma z tej samej serii",
        "uk": "Таця для трьох свічників Ausma тієї ж серії"
      },
      "size": [
        230.21,
        229.67,
        24.65
      ],
      "model": "/sets/35_Trilis_Classic.glb",
      "image": "/sets/35_Trilis_Classic.webp",
      "preview": false,
      "finishes": [],
      "waxes": [],
      "scents": [],
      "candle": false,
      "waxLevel": 0,
      "waxRadius": 0,
      "seats": [
        [
          -51,
          -45
        ],
        [
          51,
          -45
        ],
        [
          0,
          51
        ]
      ],
      "deck": 6.4,
      "fits": [
        "11_Ausma_Classic"
      ]
    },
    {
      "id": "36_Sturis_Modern",
      "name": {
        "en": "Stūris · Modern",
        "lv": "Stūris · Modern",
        "ru": "Stūris · Modern",
        "pl": "Stūris · Modern",
        "uk": "Stūris · Modern"
      },
      "active": true,
      "cents": 2600,
      "group": "tray",
      "detail": {
        "en": "Tray for three matching Ausma holders",
        "lv": "Paplāte trim atbilstošiem Ausma svečturiem",
        "ru": "Поднос для трёх подсвечников Ausma той же серии",
        "pl": "Taca na trzy świeczniki Ausma z tej samej serii",
        "uk": "Таця для трьох свічників Ausma тієї ж серії"
      },
      "size": [
        239.4,
        225.02,
        22.2
      ],
      "model": "/sets/36_Sturis_Modern.glb",
      "image": "/sets/36_Sturis_Modern.webp",
      "preview": false,
      "finishes": [],
      "waxes": [],
      "scents": [],
      "candle": false,
      "waxLevel": 0,
      "waxRadius": 0,
      "seats": [
        [
          -51,
          -45
        ],
        [
          51,
          -45
        ],
        [
          0,
          51
        ]
      ],
      "deck": 6.4,
      "fits": [
        "11_Ausma_Modern"
      ]
    },
    {
      "id": "37_Rozete_Classic",
      "name": {
        "en": "Rozete · Classic",
        "lv": "Rozete · Classic",
        "ru": "Rozete · Classic",
        "pl": "Rozete · Classic",
        "uk": "Rozete · Classic"
      },
      "active": true,
      "cents": 2900,
      "group": "tray",
      "detail": {
        "en": "Tray for four matching Ausma holders",
        "lv": "Paplāte četriem atbilstošiem Ausma svečturiem",
        "ru": "Поднос для четырёх подсвечников Ausma той же серии",
        "pl": "Taca na cztery świeczniki Ausma z tej samej serii",
        "uk": "Таця для чотирьох свічників Ausma тієї ж серії"
      },
      "size": [
        236,
        236,
        24.65
      ],
      "model": "/sets/37_Rozete_Classic.glb",
      "image": "/sets/37_Rozete_Classic.webp",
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
          -50
        ],
        [
          50,
          -50
        ],
        [
          -50,
          50
        ],
        [
          50,
          50
        ]
      ],
      "deck": 6.4,
      "fits": [
        "11_Ausma_Classic"
      ]
    },
    {
      "id": "38_Rezgis_Modern",
      "name": {
        "en": "Režģis · Modern",
        "lv": "Režģis · Modern",
        "ru": "Režģis · Modern",
        "pl": "Režģis · Modern",
        "uk": "Režģis · Modern"
      },
      "active": true,
      "cents": 2900,
      "group": "tray",
      "detail": {
        "en": "Tray for four matching Ausma holders",
        "lv": "Paplāte četriem atbilstošiem Ausma svečturiem",
        "ru": "Поднос для четырёх подсвечников Ausma той же серии",
        "pl": "Taca na cztery świeczniki Ausma z tej samej serii",
        "uk": "Таця для чотирьох свічників Ausma тієї ж серії"
      },
      "size": [
        239.4,
        239.84,
        22.2
      ],
      "model": "/sets/38_Rezgis_Modern.glb",
      "image": "/sets/38_Rezgis_Modern.webp",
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
          -50
        ],
        [
          50,
          -50
        ],
        [
          -50,
          50
        ],
        [
          50,
          50
        ]
      ],
      "deck": 6.4,
      "fits": [
        "11_Ausma_Modern"
      ]
    },
    {
      "id": "30_Ovala_Classic",
      "name": {
        "en": "Ovāla · Classic",
        "lv": "Ovāla · Classic",
        "ru": "Ovāla · Classic",
        "pl": "Ovāla · Classic",
        "uk": "Ovāla · Classic"
      },
      "active": true,
      "cents": 1900,
      "group": "tray",
      "detail": {
        "en": "Tray for two matching Ausma holders",
        "lv": "Paplāte diviem atbilstošiem Ausma svečturiem",
        "ru": "Поднос для двух подсвечников Ausma той же серии",
        "pl": "Taca na dwa świeczniki Ausma z tej samej serii",
        "uk": "Таця для двох свічників Ausma тієї ж серії"
      },
      "size": [
        218.39,
        118.71,
        22.76
      ],
      "model": "/sets/30_Ovala_Classic.glb",
      "image": "/sets/30_Ovala_Classic.webp",
      "preview": false,
      "finishes": [],
      "waxes": [],
      "scents": [],
      "candle": false,
      "waxLevel": 0,
      "waxRadius": 0,
      "seats": [
        [
          -49,
          0
        ],
        [
          49,
          0
        ]
      ],
      "deck": 5.6,
      "fits": [
        "11_Ausma_Classic"
      ]
    },
    {
      "id": "31_Mala_Modern",
      "name": {
        "en": "Mala · Modern",
        "lv": "Mala · Modern",
        "ru": "Mala · Modern",
        "pl": "Mala · Modern",
        "uk": "Mala · Modern"
      },
      "active": true,
      "cents": 1900,
      "group": "tray",
      "detail": {
        "en": "Tray for two matching Ausma holders",
        "lv": "Paplāte diviem atbilstošiem Ausma svečturiem",
        "ru": "Поднос для двух подсвечников Ausma той же серии",
        "pl": "Taca na dwa świeczniki Ausma z tej samej serii",
        "uk": "Таця для двох свічників Ausma тієї ж серії"
      },
      "size": [
        218.31,
        118.34,
        21.5
      ],
      "model": "/sets/31_Mala_Modern.glb",
      "image": "/sets/31_Mala_Modern.webp",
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
          0
        ],
        [
          43,
          1
        ]
      ],
      "deck": 5.6,
      "fits": [
        "11_Ausma_Modern"
      ]
    },
    {
      "id": "41_Saule_Gift",
      "name": {
        "en": "Saule",
        "lv": "Saule",
        "ru": "Saule",
        "pl": "Saule",
        "uk": "Saule"
      },
      "active": true,
      "cents": 900,
      "group": "gift",
      "detail": {
        "en": "Latvian sun · LED tealight holder",
        "lv": "Latvijas saule · LED tējas sveces turētājs",
        "ru": "Солнце Латвии · подставка для LED-свечи",
        "pl": "Łotewskie słońce · świecznik LED",
        "uk": "Сонце Латвії · підставка для LED-свічки"
      },
      "size": [
        81.7,
        81.7,
        21
      ],
      "model": "/sets/41_Saule_Gift.glb",
      "image": "/sets/41_Saule_Gift.webp",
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
      "id": "42_Sils_Gift",
      "name": {
        "en": "Sils",
        "lv": "Sils",
        "ru": "Sils",
        "pl": "Sils",
        "uk": "Sils"
      },
      "active": true,
      "cents": 1000,
      "group": "gift",
      "detail": {
        "en": "Pine grove · photo holder",
        "lv": "Priežu sils · foto turētājs",
        "ru": "Сосновый бор · держатель для фото",
        "pl": "Sosnowy las · stojak na zdjęcia",
        "uk": "Сосновий бір · тримач для фото"
      },
      "size": [
        78,
        27.45,
        36.5
      ],
      "model": "/sets/42_Sils_Gift.glb",
      "image": "/sets/42_Sils_Gift.webp",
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
      "id": "43_Bastions_Gift",
      "name": {
        "en": "Bastions",
        "lv": "Bastions",
        "ru": "Bastions",
        "pl": "Bastions",
        "uk": "Bastions"
      },
      "active": true,
      "cents": 1100,
      "group": "gift",
      "detail": {
        "en": "Daugavpils fortress · LED tealight holder",
        "lv": "Daugavpils cietoksnis · LED tējas sveces turētājs",
        "ru": "Даугавпилсская крепость · подставка для LED-свечи",
        "pl": "Twierdza w Dyneburgu · świecznik LED",
        "uk": "Даугавпілська фортеця · підставка для LED-свічки"
      },
      "size": [
        78.9,
        78.9,
        22.9
      ],
      "model": "/sets/43_Bastions_Gift.glb",
      "image": "/sets/43_Bastions_Gift.webp",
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
      "id": "44_Tilts_Gift",
      "name": {
        "en": "Tilts",
        "lv": "Tilts",
        "ru": "Tilts",
        "pl": "Tilts",
        "uk": "Tilts"
      },
      "active": true,
      "cents": 1000,
      "group": "gift",
      "detail": {
        "en": "Daugava bridge · postcard holder",
        "lv": "Daugavas tilts · pastkaršu turētājs",
        "ru": "Мост через Даугаву · держатель для открыток",
        "pl": "Most nad Dźwiną · stojak na pocztówki",
        "uk": "Міст через Даугаву · тримач для листівок"
      },
      "size": [
        83.97,
        27.45,
        29.6
      ],
      "model": "/sets/44_Tilts_Gift.glb",
      "image": "/sets/44_Tilts_Gift.webp",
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
      "id": "45_Majup_Gift",
      "name": {
        "en": "Mājup",
        "lv": "Mājup",
        "ru": "Mājup",
        "pl": "Mājup",
        "uk": "Mājup"
      },
      "active": true,
      "cents": 1000,
      "group": "gift",
      "detail": {
        "en": "Three houses · family photo holder",
        "lv": "Trīs mājas · ģimenes foto turētājs",
        "ru": "Три дома · держатель для семейного фото",
        "pl": "Trzy domki · stojak na rodzinne zdjęcie",
        "uk": "Три будинки · тримач для родинного фото"
      },
      "size": [
        76.98,
        27.45,
        39.61
      ],
      "model": "/sets/45_Majup_Gift.glb",
      "image": "/sets/45_Majup_Gift.webp",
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
      "id": "46_Sirds_Gift",
      "name": {
        "en": "Sirds",
        "lv": "Sirds",
        "ru": "Sirds",
        "pl": "Sirds",
        "uk": "Sirds"
      },
      "active": true,
      "cents": 900,
      "group": "gift",
      "detail": {
        "en": "Heart-shaped ring dish",
        "lv": "Sirds formas trauciņš gredzeniem",
        "ru": "Блюдце для колец в форме сердца",
        "pl": "Miseczka na pierścionki w kształcie serca",
        "uk": "Блюдце для каблучок у формі серця"
      },
      "size": [
        91.2,
        87.17,
        16
      ],
      "model": "/sets/46_Sirds_Gift.glb",
      "image": "/sets/46_Sirds_Gift.webp",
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
      "id": "47_Kopa_Gift",
      "name": {
        "en": "Kopā",
        "lv": "Kopā",
        "ru": "Kopā",
        "pl": "Kopā",
        "uk": "Kopā"
      },
      "active": true,
      "cents": 1200,
      "group": "gift",
      "detail": {
        "en": "Twin vase for dried stems",
        "lv": "Dubultvāzīte sausajiem ziediem",
        "ru": "Парная вазочка для сухоцветов",
        "pl": "Podwójny wazonik na suszki",
        "uk": "Подвійна вазочка для сухоцвітів"
      },
      "size": [
        63,
        38,
        53
      ],
      "model": "/sets/47_Kopa_Gift.glb",
      "image": "/sets/47_Kopa_Gift.webp",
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
      "id": "26_Lilija_Classic",
      "name": {
        "en": "Lilija · Classic",
        "lv": "Lilija · Classic",
        "ru": "Lilija · Classic",
        "pl": "Lilija · Classic",
        "uk": "Lilija · Classic"
      },
      "active": true,
      "cents": 3200,
      "group": "green",
      "detail": {
        "en": "Sculptural vase for dried flowers",
        "lv": "Skulpturāla vāze sausajiem ziediem",
        "ru": "Скульптурная ваза для сухоцветов",
        "pl": "Dekoracyjny wazon na suszki",
        "uk": "Скульптурна ваза для сухоцвітів"
      },
      "size": [
        112.28,
        112.99,
        184
      ],
      "model": "/sets/26_Lilija_Classic.glb",
      "image": "/sets/26_Lilija_Classic.webp",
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
      "id": "27_Loks_Modern",
      "name": {
        "en": "Loks · Modern",
        "lv": "Loks · Modern",
        "ru": "Loks · Modern",
        "pl": "Loks · Modern",
        "uk": "Loks · Modern"
      },
      "active": true,
      "cents": 3200,
      "group": "green",
      "detail": {
        "en": "Sculptural vase for dried flowers",
        "lv": "Skulpturāla vāze sausajiem ziediem",
        "ru": "Скульптурная ваза для сухоцветов",
        "pl": "Dekoracyjny wazon na suszki",
        "uk": "Скульптурна ваза для сухоцвітів"
      },
      "size": [
        124.1,
        58.39,
        166
      ],
      "model": "/sets/27_Loks_Modern.glb",
      "image": "/sets/27_Loks_Modern.webp",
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
      "id": "28_Mals_Classic",
      "name": {
        "en": "Māls · Classic",
        "lv": "Māls · Classic",
        "ru": "Māls · Classic",
        "pl": "Māls · Classic",
        "uk": "Māls · Classic"
      },
      "active": true,
      "cents": 2400,
      "group": "green",
      "detail": {
        "en": "Planter with saucer",
        "lv": "Puķupods ar paliktni",
        "ru": "Цветочный горшок с поддоном",
        "pl": "Doniczka z podstawką",
        "uk": "Квітковий горщик з піддоном"
      },
      "size": [
        138.4,
        138.4,
        114
      ],
      "model": "/sets/28_Mals_Classic.glb",
      "image": "/sets/28_Mals_Classic.webp",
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
      "id": "29_Suna_Modern",
      "name": {
        "en": "Sūna · Modern",
        "lv": "Sūna · Modern",
        "ru": "Sūna · Modern",
        "pl": "Sūna · Modern",
        "uk": "Sūna · Modern"
      },
      "active": true,
      "cents": 2400,
      "group": "green",
      "detail": {
        "en": "Planter with saucer",
        "lv": "Puķupods ar paliktni",
        "ru": "Цветочный горшок с поддоном",
        "pl": "Doniczka z podstawką",
        "uk": "Квітковий горщик з піддоном"
      },
      "size": [
        136.87,
        136.89,
        94
      ],
      "model": "/sets/29_Suna_Modern.glb",
      "image": "/sets/29_Suna_Modern.webp",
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
      "id": "05_Asns_Classic",
      "name": {
        "en": "Asns · Classic",
        "lv": "Asns · Classic",
        "ru": "Asns · Classic",
        "pl": "Asns · Classic",
        "uk": "Asns · Classic"
      },
      "active": true,
      "cents": 1500,
      "group": "green",
      "detail": {
        "en": "Mini planter with insert",
        "lv": "Mazs puķupods ar ieliktni",
        "ru": "Мини-кашпо со вставкой",
        "pl": "Mała doniczka z wkładem",
        "uk": "Мінікашпо зі вставкою"
      },
      "size": [
        85.54,
        85.66,
        64
      ],
      "model": "/sets/05_Asns_Classic.glb",
      "image": "/sets/05_Asns_Classic.webp",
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
      "id": "05_Asns_Modern",
      "name": {
        "en": "Asns · Modern",
        "lv": "Asns · Modern",
        "ru": "Asns · Modern",
        "pl": "Asns · Modern",
        "uk": "Asns · Modern"
      },
      "active": true,
      "cents": 1500,
      "group": "green",
      "detail": {
        "en": "Mini planter with insert",
        "lv": "Mazs puķupods ar ieliktni",
        "ru": "Мини-кашпо со вставкой",
        "pl": "Mała doniczka z wkładem",
        "uk": "Мінікашпо зі вставкою"
      },
      "size": [
        115.08,
        112.69,
        64
      ],
      "model": "/sets/05_Asns_Modern.glb",
      "image": "/sets/05_Asns_Modern.webp",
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
      "id": "04_Aka_Classic",
      "name": {
        "en": "Aka · Classic",
        "lv": "Aka · Classic",
        "ru": "Aka · Classic",
        "pl": "Aka · Classic",
        "uk": "Aka · Classic"
      },
      "active": true,
      "cents": 1700,
      "group": "green",
      "detail": {
        "en": "Single-stem vase with vial",
        "lv": "Vāze vienam ziedam ar mēģeni",
        "ru": "Ваза с колбой для одного цветка",
        "pl": "Wazon z fiolką na jeden kwiat",
        "uk": "Ваза з колбою для однієї квітки"
      },
      "size": [
        129.76,
        86.58,
        74.19
      ],
      "model": "/sets/04_Aka_Classic.glb",
      "image": "/sets/04_Aka_Classic.webp",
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
      "id": "04_Aka_Modern",
      "name": {
        "en": "Aka · Modern",
        "lv": "Aka · Modern",
        "ru": "Aka · Modern",
        "pl": "Aka · Modern",
        "uk": "Aka · Modern"
      },
      "active": true,
      "cents": 1700,
      "group": "green",
      "detail": {
        "en": "Single-stem vase with vial",
        "lv": "Vāze vienam ziedam ar mēģeni",
        "ru": "Ваза с колбой для одного цветка",
        "pl": "Wazon z fiolką na jeden kwiat",
        "uk": "Ваза з колбою для однієї квітки"
      },
      "size": [
        117.6,
        58.06,
        97.82
      ],
      "model": "/sets/04_Aka_Modern.glb",
      "image": "/sets/04_Aka_Modern.webp",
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
      "id": "13_Gadi_Classic",
      "name": {
        "en": "Gadi · Classic",
        "lv": "Gadi · Classic",
        "ru": "Gadi · Classic",
        "pl": "Gadi · Classic",
        "uk": "Gadi · Classic"
      },
      "active": true,
      "cents": 800,
      "group": "home",
      "detail": {
        "en": "Round coaster",
        "lv": "Apaļš paliktnis",
        "ru": "Круглая подставка под чашку",
        "pl": "Okrągła podkładka",
        "uk": "Кругла підставка під чашку"
      },
      "size": [
        111.07,
        111.46,
        13.22
      ],
      "model": "/sets/13_Gadi_Classic.glb",
      "image": "/sets/13_Gadi_Classic.webp",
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
      "id": "13_Gadi_Modern",
      "name": {
        "en": "Gadi · Modern",
        "lv": "Gadi · Modern",
        "ru": "Gadi · Modern",
        "pl": "Gadi · Modern",
        "uk": "Gadi · Modern"
      },
      "active": true,
      "cents": 800,
      "group": "home",
      "detail": {
        "en": "Round coaster",
        "lv": "Apaļš paliktnis",
        "ru": "Круглая подставка под чашку",
        "pl": "Okrągła podkładka",
        "uk": "Кругла підставка під чашку"
      },
      "size": [
        114.37,
        114.43,
        13.22
      ],
      "model": "/sets/13_Gadi_Modern.glb",
      "image": "/sets/13_Gadi_Modern.webp",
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
      "id": "03_Lapa_Classic",
      "name": {
        "en": "Lapa · Classic",
        "lv": "Lapa · Classic",
        "ru": "Lapa · Classic",
        "pl": "Lapa · Classic",
        "uk": "Lapa · Classic"
      },
      "active": true,
      "cents": 1200,
      "group": "home",
      "detail": {
        "en": "Coaster with tea bag rest",
        "lv": "Krūzes paliktnis ar vietu tējas maisiņam",
        "ru": "Подставка для чашки и чайного пакетика",
        "pl": "Podkładka pod kubek i torebkę herbaty",
        "uk": "Підставка для чашки й пакетика чаю"
      },
      "size": [
        155.01,
        104.8,
        21.24
      ],
      "model": "/sets/03_Lapa_Classic.glb",
      "image": "/sets/03_Lapa_Classic.webp",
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
      "id": "03_Lapa_Modern",
      "name": {
        "en": "Lapa · Modern",
        "lv": "Lapa · Modern",
        "ru": "Lapa · Modern",
        "pl": "Lapa · Modern",
        "uk": "Lapa · Modern"
      },
      "active": true,
      "cents": 1200,
      "group": "home",
      "detail": {
        "en": "Coaster with tea bag rest",
        "lv": "Krūzes paliktnis ar vietu tējas maisiņam",
        "ru": "Подставка для чашки и чайного пакетика",
        "pl": "Podkładka pod kubek i torebkę herbaty",
        "uk": "Підставка для чашки й пакетика чаю"
      },
      "size": [
        156.03,
        110.15,
        21.24
      ],
      "model": "/sets/03_Lapa_Modern.glb",
      "image": "/sets/03_Lapa_Modern.webp",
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
      "id": "14_Vilnis_Classic",
      "name": {
        "en": "Vilnis · Classic",
        "lv": "Vilnis · Classic",
        "ru": "Vilnis · Classic",
        "pl": "Vilnis · Classic",
        "uk": "Vilnis · Classic"
      },
      "active": true,
      "cents": 1300,
      "group": "home",
      "detail": {
        "en": "Soap dish with drain",
        "lv": "Ziepju trauks ar noteci",
        "ru": "Мыльница со сливом",
        "pl": "Mydelniczka z odpływem",
        "uk": "Мильниця зі стоком"
      },
      "size": [
        142,
        117.86,
        24.08
      ],
      "model": "/sets/14_Vilnis_Classic.glb",
      "image": "/sets/14_Vilnis_Classic.webp",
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
      "id": "14_Vilnis_Modern",
      "name": {
        "en": "Vilnis · Modern",
        "lv": "Vilnis · Modern",
        "ru": "Vilnis · Modern",
        "pl": "Vilnis · Modern",
        "uk": "Vilnis · Modern"
      },
      "active": true,
      "cents": 1300,
      "group": "home",
      "detail": {
        "en": "Soap dish with drain",
        "lv": "Ziepju trauks ar noteci",
        "ru": "Мыльница со сливом",
        "pl": "Mydelniczka z odpływem",
        "uk": "Мильниця зі стоком"
      },
      "size": [
        142.23,
        91.15,
        24.08
      ],
      "model": "/sets/14_Vilnis_Modern.glb",
      "image": "/sets/14_Vilnis_Modern.webp",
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
      "id": "02_Meldri_Classic",
      "name": {
        "en": "Meldri · Classic",
        "lv": "Meldri · Classic",
        "ru": "Meldri · Classic",
        "pl": "Meldri · Classic",
        "uk": "Meldri · Classic"
      },
      "active": true,
      "cents": 1800,
      "group": "home",
      "detail": {
        "en": "Toothbrush stand with two cups",
        "lv": "Zobu suku statīvs ar divām glāzītēm",
        "ru": "Подставка для зубных щёток с двумя стаканчиками",
        "pl": "Stojak na szczoteczki z dwoma kubkami",
        "uk": "Підставка для зубних щіток із двома склянками"
      },
      "size": [
        94.27,
        58.03,
        69
      ],
      "model": "/sets/02_Meldri_Classic.glb",
      "image": "/sets/02_Meldri_Classic.webp",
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
      "id": "02_Meldri_Modern",
      "name": {
        "en": "Meldri · Modern",
        "lv": "Meldri · Modern",
        "ru": "Meldri · Modern",
        "pl": "Meldri · Modern",
        "uk": "Meldri · Modern"
      },
      "active": true,
      "cents": 1800,
      "group": "home",
      "detail": {
        "en": "Toothbrush stand with two cups",
        "lv": "Zobu suku statīvs ar divām glāzītēm",
        "ru": "Подставка для зубных щёток с двумя стаканчиками",
        "pl": "Stojak na szczoteczki z dwoma kubkami",
        "uk": "Підставка для зубних щіток із двома склянками"
      },
      "size": [
        110.85,
        83.7,
        69
      ],
      "model": "/sets/02_Meldri_Modern.glb",
      "image": "/sets/02_Meldri_Modern.webp",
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
      "id": "04_Vainags_Classic",
      "name": {
        "en": "Vainags · Classic",
        "lv": "Vainags · Classic",
        "ru": "Vainags · Classic",
        "pl": "Vainags · Classic",
        "uk": "Vainags · Classic"
      },
      "active": true,
      "cents": 1400,
      "group": "home",
      "detail": {
        "en": "Cotton pad dispenser",
        "lv": "Vates plāksnīšu turētājs",
        "ru": "Держатель ватных дисков",
        "pl": "Pojemnik na płatki kosmetyczne",
        "uk": "Тримач ватних дисків"
      },
      "size": [
        88.96,
        87.06,
        82.09
      ],
      "model": "/sets/04_Vainags_Classic.glb",
      "image": "/sets/04_Vainags_Classic.webp",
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
      "id": "04_Vainags_Modern",
      "name": {
        "en": "Vainags · Modern",
        "lv": "Vainags · Modern",
        "ru": "Vainags · Modern",
        "pl": "Vainags · Modern",
        "uk": "Vainags · Modern"
      },
      "active": true,
      "cents": 1400,
      "group": "home",
      "detail": {
        "en": "Cotton pad dispenser",
        "lv": "Vates plāksnīšu turētājs",
        "ru": "Держатель ватных дисков",
        "pl": "Pojemnik na płatki kosmetyczne",
        "uk": "Тримач ватних дисків"
      },
      "size": [
        93.57,
        93.92,
        82.7
      ],
      "model": "/sets/04_Vainags_Modern.glb",
      "image": "/sets/04_Vainags_Modern.webp",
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
      "id": "06_Laiva_Classic",
      "name": {
        "en": "Laiva · Classic",
        "lv": "Laiva · Classic",
        "ru": "Laiva · Classic",
        "pl": "Laiva · Classic",
        "uk": "Laiva · Classic"
      },
      "active": true,
      "cents": 1200,
      "group": "home",
      "detail": {
        "en": "Spoon rest",
        "lv": "Karotes paliktnis",
        "ru": "Подставка под ложку",
        "pl": "Podstawka pod łyżkę",
        "uk": "Підставка для ложки"
      },
      "size": [
        168.14,
        70.87,
        34.45
      ],
      "model": "/sets/06_Laiva_Classic.glb",
      "image": "/sets/06_Laiva_Classic.webp",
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
      "id": "06_Laiva_Modern",
      "name": {
        "en": "Laiva · Modern",
        "lv": "Laiva · Modern",
        "ru": "Laiva · Modern",
        "pl": "Laiva · Modern",
        "uk": "Laiva · Modern"
      },
      "active": true,
      "cents": 1200,
      "group": "home",
      "detail": {
        "en": "Spoon rest",
        "lv": "Karotes paliktnis",
        "ru": "Подставка под ложку",
        "pl": "Podstawka pod łyżkę",
        "uk": "Підставка для ложки"
      },
      "size": [
        179.75,
        75.69,
        24.14
      ],
      "model": "/sets/06_Laiva_Modern.glb",
      "image": "/sets/06_Laiva_Modern.webp",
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
      "id": "09_Kroka_Classic",
      "name": {
        "en": "Kroka · Classic",
        "lv": "Kroka · Classic",
        "ru": "Kroka · Classic",
        "pl": "Kroka · Classic",
        "uk": "Kroka · Classic"
      },
      "active": true,
      "cents": 1400,
      "group": "home",
      "detail": {
        "en": "Napkin holder",
        "lv": "Salvešu turētājs",
        "ru": "Салфетница",
        "pl": "Serwetnik",
        "uk": "Серветниця"
      },
      "size": [
        117.73,
        56.19,
        78
      ],
      "model": "/sets/09_Kroka_Classic.glb",
      "image": "/sets/09_Kroka_Classic.webp",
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
      "id": "09_Kroka_Modern",
      "name": {
        "en": "Kroka · Modern",
        "lv": "Kroka · Modern",
        "ru": "Kroka · Modern",
        "pl": "Kroka · Modern",
        "uk": "Kroka · Modern"
      },
      "active": true,
      "cents": 1400,
      "group": "home",
      "detail": {
        "en": "Napkin holder",
        "lv": "Salvešu turētājs",
        "ru": "Салфетница",
        "pl": "Serwetnik",
        "uk": "Серветниця"
      },
      "size": [
        117.73,
        76.04,
        64.7
      ],
      "model": "/sets/09_Kroka_Modern.glb",
      "image": "/sets/09_Kroka_Modern.webp",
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
      "id": "03_Dzirnas_Classic",
      "name": {
        "en": "Dzirnas · Classic",
        "lv": "Dzirnas · Classic",
        "ru": "Dzirnas · Classic",
        "pl": "Dzirnas · Classic",
        "uk": "Dzirnas · Classic"
      },
      "active": true,
      "cents": 2000,
      "group": "desk",
      "detail": {
        "en": "Two-tier desk organiser",
        "lv": "Divu līmeņu galda organizators",
        "ru": "Двухъярусный органайзер",
        "pl": "Dwupoziomowy organizer",
        "uk": "Двоярусний органайзер"
      },
      "size": [
        101.88,
        101.87,
        45
      ],
      "model": "/sets/03_Dzirnas_Classic.glb",
      "image": "/sets/03_Dzirnas_Classic.webp",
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
      "id": "03_Dzirnas_Modern",
      "name": {
        "en": "Dzirnas · Modern",
        "lv": "Dzirnas · Modern",
        "ru": "Dzirnas · Modern",
        "pl": "Dzirnas · Modern",
        "uk": "Dzirnas · Modern"
      },
      "active": true,
      "cents": 2000,
      "group": "desk",
      "detail": {
        "en": "Two-tier desk organiser",
        "lv": "Divu līmeņu galda organizators",
        "ru": "Двухъярусный органайзер",
        "pl": "Dwupoziomowy organizer",
        "uk": "Двоярусний органайзер"
      },
      "size": [
        109.96,
        109.96,
        45
      ],
      "model": "/sets/03_Dzirnas_Modern.glb",
      "image": "/sets/03_Dzirnas_Modern.webp",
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
      "id": "08_Stelles_Classic",
      "name": {
        "en": "Stelles · Classic",
        "lv": "Stelles · Classic",
        "ru": "Stelles · Classic",
        "pl": "Stelles · Classic",
        "uk": "Stelles · Classic"
      },
      "active": true,
      "cents": 1200,
      "group": "desk",
      "detail": {
        "en": "Cable organiser",
        "lv": "Vadu turētājs",
        "ru": "Держатель проводов",
        "pl": "Organizer na kable",
        "uk": "Тримач дротів"
      },
      "size": [
        121.68,
        61.31,
        34.81
      ],
      "model": "/sets/08_Stelles_Classic.glb",
      "image": "/sets/08_Stelles_Classic.webp",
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
      "id": "08_Stelles_Modern",
      "name": {
        "en": "Stelles · Modern",
        "lv": "Stelles · Modern",
        "ru": "Stelles · Modern",
        "pl": "Stelles · Modern",
        "uk": "Stelles · Modern"
      },
      "active": true,
      "cents": 1200,
      "group": "desk",
      "detail": {
        "en": "Cable organiser",
        "lv": "Vadu turētājs",
        "ru": "Держатель проводов",
        "pl": "Organizer na kable",
        "uk": "Тримач дротів"
      },
      "size": [
        84.26,
        50.28,
        30.63
      ],
      "model": "/sets/08_Stelles_Modern.glb",
      "image": "/sets/08_Stelles_Modern.webp",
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
      "id": "01_Kokle_Classic",
      "name": {
        "en": "Kokle · Classic",
        "lv": "Kokle · Classic",
        "ru": "Kokle · Classic",
        "pl": "Kokle · Classic",
        "uk": "Kokle · Classic"
      },
      "active": true,
      "cents": 1600,
      "group": "desk",
      "detail": {
        "en": "Glasses cradle",
        "lv": "Briļļu statīvs",
        "ru": "Подставка для очков",
        "pl": "Stojak na okulary",
        "uk": "Підставка для окулярів"
      },
      "size": [
        185.2,
        76.15,
        37.3
      ],
      "model": "/sets/01_Kokle_Classic.glb",
      "image": "/sets/01_Kokle_Classic.webp",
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
      "id": "01_Kokle_Modern",
      "name": {
        "en": "Kokle · Modern",
        "lv": "Kokle · Modern",
        "ru": "Kokle · Modern",
        "pl": "Kokle · Modern",
        "uk": "Kokle · Modern"
      },
      "active": true,
      "cents": 1600,
      "group": "desk",
      "detail": {
        "en": "Glasses cradle",
        "lv": "Briļļu statīvs",
        "ru": "Подставка для очков",
        "pl": "Stojak na okulary",
        "uk": "Підставка для окулярів"
      },
      "size": [
        200.95,
        97.67,
        40.29
      ],
      "model": "/sets/01_Kokle_Modern.glb",
      "image": "/sets/01_Kokle_Modern.webp",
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
      "id": "06_Sakta_Classic",
      "name": {
        "en": "Sakta · Classic",
        "lv": "Sakta · Classic",
        "ru": "Sakta · Classic",
        "pl": "Sakta · Classic",
        "uk": "Sakta · Classic"
      },
      "active": true,
      "cents": 1200,
      "group": "desk",
      "detail": {
        "en": "Photo and ring holder",
        "lv": "Foto un gredzenu turētājs",
        "ru": "Держатель для фото и колец",
        "pl": "Stojak na zdjęcia i pierścionki",
        "uk": "Тримач для фото й каблучок"
      },
      "size": [
        77.61,
        80.09,
        40.5
      ],
      "model": "/sets/06_Sakta_Classic.glb",
      "image": "/sets/06_Sakta_Classic.webp",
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
      "id": "06_Sakta_Modern",
      "name": {
        "en": "Sakta · Modern",
        "lv": "Sakta · Modern",
        "ru": "Sakta · Modern",
        "pl": "Sakta · Modern",
        "uk": "Sakta · Modern"
      },
      "active": true,
      "cents": 1200,
      "group": "desk",
      "detail": {
        "en": "Photo and ring holder",
        "lv": "Foto un gredzenu turētājs",
        "ru": "Держатель для фото и колец",
        "pl": "Stojak na zdjęcia i pierścionki",
        "uk": "Тримач для фото й каблучок"
      },
      "size": [
        103.18,
        90.86,
        54.92
      ],
      "model": "/sets/06_Sakta_Modern.glb",
      "image": "/sets/06_Sakta_Modern.webp",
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
      "id": "07_Josta_Classic",
      "name": {
        "en": "Josta · Classic",
        "lv": "Josta · Classic",
        "ru": "Josta · Classic",
        "pl": "Josta · Classic",
        "uk": "Josta · Classic"
      },
      "active": true,
      "cents": 1700,
      "group": "desk",
      "detail": {
        "en": "Charging stand · cable excluded",
        "lv": "Uzlādes statīvs bez vada",
        "ru": "Подставка для зарядки без кабеля",
        "pl": "Stojak do ładowania bez kabla",
        "uk": "Підставка для заряджання без кабелю"
      },
      "size": [
        136.42,
        81.79,
        101.76
      ],
      "model": "/sets/07_Josta_Classic.glb",
      "image": "/sets/07_Josta_Classic.webp",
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
      "id": "07_Josta_Modern",
      "name": {
        "en": "Josta · Modern",
        "lv": "Josta · Modern",
        "ru": "Josta · Modern",
        "pl": "Josta · Modern",
        "uk": "Josta · Modern"
      },
      "active": true,
      "cents": 1700,
      "group": "desk",
      "detail": {
        "en": "Charging stand · cable excluded",
        "lv": "Uzlādes statīvs bez vada",
        "ru": "Подставка для зарядки без кабеля",
        "pl": "Stojak do ładowania bez kabla",
        "uk": "Підставка для заряджання без кабелю"
      },
      "size": [
        98.8,
        73.25,
        88.76
      ],
      "model": "/sets/07_Josta_Modern.glb",
      "image": "/sets/07_Josta_Modern.webp",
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
      "id": "10_Pults_Classic",
      "name": {
        "en": "Pults · Classic",
        "lv": "Pults · Classic",
        "ru": "Pults · Classic",
        "pl": "Pults · Classic",
        "uk": "Pults · Classic"
      },
      "active": true,
      "cents": 1600,
      "group": "desk",
      "detail": {
        "en": "Remote control holder",
        "lv": "Tālvadības pulšu turētājs",
        "ru": "Подставка для пультов",
        "pl": "Stojak na piloty",
        "uk": "Підставка для пультів"
      },
      "size": [
        124.97,
        55.57,
        80.24
      ],
      "model": "/sets/10_Pults_Classic.glb",
      "image": "/sets/10_Pults_Classic.webp",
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
      "id": "10_Pults_Modern",
      "name": {
        "en": "Pults · Modern",
        "lv": "Pults · Modern",
        "ru": "Pults · Modern",
        "pl": "Pults · Modern",
        "uk": "Pults · Modern"
      },
      "active": true,
      "cents": 1600,
      "group": "desk",
      "detail": {
        "en": "Remote control holder",
        "lv": "Tālvadības pulšu turētājs",
        "ru": "Подставка для пультов",
        "pl": "Stojak na piloty",
        "uk": "Підставка для пультів"
      },
      "size": [
        150.11,
        78.71,
        75.93
      ],
      "model": "/sets/10_Pults_Modern.glb",
      "image": "/sets/10_Pults_Modern.webp",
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
      "id": "bloom",
      "name": {
        "en": "First bloom",
        "lv": "Pirmie ziedi",
        "ru": "Первоцвет",
        "pl": "Pierwszy kwiat",
        "uk": "Первоцвіт"
      },
      "image": "/sets/bloom.webp",
      "active": true,
      "lines": [
        {
          "piece": "26_Lilija_Classic",
          "finish": "malachite"
        },
        {
          "piece": "34_Kolonna_Classic",
          "finish": "champagne",
          "wax": "soy",
          "scent": "none"
        },
        {
          "piece": "46_Sirds_Gift",
          "finish": "pink"
        }
      ]
    },
    {
      "id": "dusk",
      "name": {
        "en": "After dark",
        "lv": "Krēslā",
        "ru": "Сумерки",
        "pl": "Po zmroku",
        "uk": "Сутінки"
      },
      "image": "/sets/dusk.webp",
      "active": true,
      "lines": [
        {
          "piece": "36_Sturis_Modern",
          "finish": "gold"
        },
        {
          "piece": "11_Ausma_Modern",
          "finish": "silver"
        },
        {
          "piece": "11_Ausma_Modern",
          "finish": "gold"
        },
        {
          "piece": "11_Ausma_Modern",
          "finish": "champagne"
        }
      ]
    },
    {
      "id": "river",
      "name": {
        "en": "By the Daugava",
        "lv": "Pie Daugavas",
        "ru": "У Даугавы",
        "pl": "Nad Dźwiną",
        "uk": "Біля Даугави"
      },
      "image": "/sets/river.webp",
      "active": true,
      "lines": [
        {
          "piece": "47_Kopa_Gift",
          "finish": "terracotta"
        },
        {
          "piece": "41_Saule_Gift",
          "finish": "natural-white"
        },
        {
          "piece": "44_Tilts_Gift",
          "finish": "blue"
        }
      ]
    }
  ]
}'::jsonb)
ON CONFLICT (key) DO NOTHING;
