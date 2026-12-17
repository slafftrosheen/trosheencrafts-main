-- Add two sets. Only update old piece fields that still match the original defaults.
DO $release$
DECLARE
  edits jsonb := $changes$
[
  {
    "id": "51_Valnis",
    "path": [
      "name",
      "en"
    ],
    "before": "Valnis · Ring dish",
    "after": "Valnis · Fortress LED holder"
  },
  {
    "id": "51_Valnis",
    "path": [
      "name",
      "lv"
    ],
    "before": "Valnis · Gredzenu trauciņš",
    "after": "Valnis · Cietokšņa LED svečturis"
  },
  {
    "id": "51_Valnis",
    "path": [
      "name",
      "ru"
    ],
    "before": "Valnis · Блюдце для колец",
    "after": "Valnis · Крепость для LED-свечи"
  },
  {
    "id": "51_Valnis",
    "path": [
      "name",
      "pl"
    ],
    "before": "Valnis · Miseczka na pierścionki",
    "after": "Valnis · Twierdza na świeczkę LED"
  },
  {
    "id": "51_Valnis",
    "path": [
      "name",
      "uk"
    ],
    "before": "Valnis · Блюдце для каблучок",
    "after": "Valnis · Фортеця для LED-свічки"
  },
  {
    "id": "51_Valnis",
    "path": [
      "group"
    ],
    "before": "gift",
    "after": "light"
  },
  {
    "id": "51_Valnis",
    "path": [
      "detail",
      "en"
    ],
    "before": "A miniature fortress plan surrounds the Trosheen mark inside a folded dish for rings and earrings.",
    "after": "Eight bastions surround a recessed courtyard for a small LED tealight only."
  },
  {
    "id": "51_Valnis",
    "path": [
      "detail",
      "lv"
    ],
    "before": "Miniatūrs cietokšņa plāns ieskauj Trosheen zīmi trauciņā gredzeniem un auskariem.",
    "after": "Astoņi bastioni apņem pagalmu mazai LED tējas svecei. Tikai LED."
  },
  {
    "id": "51_Valnis",
    "path": [
      "detail",
      "ru"
    ],
    "before": "Стилизованный план крепости окружает знак Trosheen на дне блюдца для колец и серёг.",
    "after": "Восемь бастионов окружают дворик только для небольшой светодиодной свечи."
  },
  {
    "id": "51_Valnis",
    "path": [
      "detail",
      "pl"
    ],
    "before": "Miniaturowy plan twierdzy otacza znak Trosheen w miseczce na pierścionki i kolczyki.",
    "after": "Osiem bastionów otacza dziedziniec wyłącznie na małą świeczkę LED."
  },
  {
    "id": "51_Valnis",
    "path": [
      "detail",
      "uk"
    ],
    "before": "Мініатюрний план фортеці оточує знак Trosheen на дні блюдця для каблучок і сережок.",
    "after": "Вісім бастіонів оточують дворик лише для маленької LED-свічки."
  },
  {
    "id": "51_Valnis",
    "path": [
      "size"
    ],
    "before": [
      73.37,
      73.37,
      27.0
    ],
    "after": [
      79.0,
      79.0,
      28.0
    ]
  },
  {
    "id": "52_Loki",
    "path": [
      "name",
      "en"
    ],
    "before": "Loki · Key rest",
    "after": "Loki · Viaduct cable rest"
  },
  {
    "id": "52_Loki",
    "path": [
      "name",
      "lv"
    ],
    "before": "Loki · Atslēgu trauciņš",
    "after": "Loki · Tilts vadiem"
  },
  {
    "id": "52_Loki",
    "path": [
      "name",
      "ru"
    ],
    "before": "Loki · Подставка для ключей",
    "after": "Loki · Мост для проводов"
  },
  {
    "id": "52_Loki",
    "path": [
      "name",
      "pl"
    ],
    "before": "Loki · Tacka na klucze",
    "after": "Loki · Mostek na przewody"
  },
  {
    "id": "52_Loki",
    "path": [
      "name",
      "uk"
    ],
    "before": "Loki · Таця для ключів",
    "after": "Loki · Міст для кабелів"
  },
  {
    "id": "52_Loki",
    "path": [
      "group"
    ],
    "before": "home",
    "after": "desk"
  },
  {
    "id": "52_Loki",
    "path": [
      "detail",
      "en"
    ],
    "before": "A lattice bridge crosses the Daugava in a small rest for a house key.",
    "after": "A railway bridge in miniature. Two open saddles keep charging cables apart above three arches."
  },
  {
    "id": "52_Loki",
    "path": [
      "detail",
      "lv"
    ],
    "before": "Nelielā trauciņā mājas atslēgai pār Daugavu stiepjas kopņu tilts.",
    "after": "Mazs dzelzceļa tilts ar divām gropēm uzlādes vadiem virs trim arkām."
  },
  {
    "id": "52_Loki",
    "path": [
      "detail",
      "ru"
    ],
    "before": "Ферменный мост через Даугаву на небольшой подставке для ключа от дома.",
    "after": "Два паза над тремя арками железнодорожного моста разделяют провода зарядки."
  },
  {
    "id": "52_Loki",
    "path": [
      "detail",
      "pl"
    ],
    "before": "Most kratownicowy nad Dźwiną na małej tacce na klucz do domu.",
    "after": "Dwa rowki nad trzema łukami kolejowego wiaduktu rozdzielają przewody do ładowania."
  },
  {
    "id": "52_Loki",
    "path": [
      "detail",
      "uk"
    ],
    "before": "Фермовий міст через Даугаву на маленькій таці для ключа від дому.",
    "after": "Дві виїмки над трьома арками залізничного мосту розділяють кабелі заряджання."
  },
  {
    "id": "52_Loki",
    "path": [
      "size"
    ],
    "before": [
      84.0,
      51.65,
      33.31
    ],
    "after": [
      78.0,
      28.0,
      36.0
    ]
  },
  {
    "id": "55_Apskaviens",
    "path": [
      "name",
      "en"
    ],
    "before": "Apskāviens · Photo holder",
    "after": "Apskāviens · Embrace sculpture"
  },
  {
    "id": "55_Apskaviens",
    "path": [
      "name",
      "lv"
    ],
    "before": "Apskāviens · Fotogrāfiju turētājs",
    "after": "Apskāviens · Skulptūra"
  },
  {
    "id": "55_Apskaviens",
    "path": [
      "name",
      "ru"
    ],
    "before": "Apskāviens · Подставка для фото",
    "after": "Apskāviens · Скульптура «Объятие»"
  },
  {
    "id": "55_Apskaviens",
    "path": [
      "name",
      "pl"
    ],
    "before": "Apskāviens · Stojak na zdjęcie",
    "after": "Apskāviens · Rzeźba Uścisk"
  },
  {
    "id": "55_Apskaviens",
    "path": [
      "name",
      "uk"
    ],
    "before": "Apskāviens · Підставка для фото",
    "after": "Apskāviens · Скульптура «Обійми»"
  },
  {
    "id": "55_Apskaviens",
    "path": [
      "group"
    ],
    "before": "desk",
    "after": "gift"
  },
  {
    "id": "55_Apskaviens",
    "path": [
      "detail",
      "en"
    ],
    "before": "Two faces meet above a small heart. The slanted slot holds a photograph or a love note.",
    "after": "Two profiles lean together. Follow the line of their arms to a tiny heart."
  },
  {
    "id": "55_Apskaviens",
    "path": [
      "detail",
      "lv"
    ],
    "before": "Divas sejas satiekas virs mazas sirds. Slīpajā gropē ieliec foto vai mīlestības vēstulīti.",
    "after": "Divi profili satuvinās. Roku līnija ved pie mazas sirds."
  },
  {
    "id": "55_Apskaviens",
    "path": [
      "detail",
      "ru"
    ],
    "before": "Два лица склонились над сердечком. В наклонный паз можно вставить фото или любовную записку.",
    "after": "Два профиля склонились друг к другу. Линии рук ведут к маленькому сердцу."
  },
  {
    "id": "55_Apskaviens",
    "path": [
      "detail",
      "pl"
    ],
    "before": "Dwie twarze spotykają się nad serduszkiem. Wsuń zdjęcie lub liścik miłosny w ukośną szczelinę.",
    "after": "Dwa profile zbliżają się do siebie. Linia ramion prowadzi do serduszka."
  },
  {
    "id": "55_Apskaviens",
    "path": [
      "detail",
      "uk"
    ],
    "before": "Два обличчя схилилися над сердечком. Вставте в похилий паз фото чи любовну записку.",
    "after": "Два профілі схиляються один до одного. Лінії рук ведуть до сердечка."
  },
  {
    "id": "57_Muziba",
    "path": [
      "name",
      "en"
    ],
    "before": "Mūžība · Twin keepsake dish",
    "after": "Mūžība · Twin ring spires"
  },
  {
    "id": "57_Muziba",
    "path": [
      "name",
      "lv"
    ],
    "before": "Mūžība · Dubultais rotu trauciņš",
    "after": "Mūžība · Divi gredzenu turētāji"
  },
  {
    "id": "57_Muziba",
    "path": [
      "name",
      "ru"
    ],
    "before": "Mūžība · Двойная подставка для украшений",
    "after": "Mūžība · Парная подставка для колец"
  },
  {
    "id": "57_Muziba",
    "path": [
      "name",
      "pl"
    ],
    "before": "Mūžība · Podwójna tacka na biżuterię",
    "after": "Mūžība · Podwójny stojak na pierścionki"
  },
  {
    "id": "57_Muziba",
    "path": [
      "name",
      "uk"
    ],
    "before": "Mūžība · Подвійна таця для прикрас",
    "after": "Mūžība · Парна підставка для каблучок"
  },
  {
    "id": "57_Muziba",
    "path": [
      "detail",
      "en"
    ],
    "before": "Two round hollows share one infinity-shaped outline. A heart marks one side and the Trosheen monogram marks the other.",
    "after": "Two tapering stems lean towards each other on an infinity-shaped base. One for each ring."
  },
  {
    "id": "57_Muziba",
    "path": [
      "detail",
      "lv"
    ],
    "before": "Divi apaļi iedobumi veido bezgalības zīmi. Vienā pusē ir sirds, otrā – Trosheen monogramma.",
    "after": "Divas smailes uz bezgalības zīmes pamatnes liecas viena pret otru. Katra savam gredzenam."
  },
  {
    "id": "57_Muziba",
    "path": [
      "detail",
      "ru"
    ],
    "before": "Две выемки образуют знак бесконечности. В одной — сердце, в другой — монограмма Trosheen.",
    "after": "Два наклонных конуса на основании в форме знака бесконечности. По одному для каждого кольца."
  },
  {
    "id": "57_Muziba",
    "path": [
      "detail",
      "pl"
    ],
    "before": "Dwa wgłębienia tworzą znak nieskończoności. W jednym jest serce, w drugim monogram Trosheen.",
    "after": "Dwa stożki na podstawie w kształcie znaku nieskończoności pochylają się ku sobie. Po jednym na każdy pierścionek."
  },
  {
    "id": "57_Muziba",
    "path": [
      "detail",
      "uk"
    ],
    "before": "Два заглиблення утворюють знак нескінченності. В одному серце, в іншому монограма Trosheen.",
    "after": "Два конуси на основі у формі знака нескінченності нахилені один до одного. По одному для кожної каблучки."
  },
  {
    "id": "57_Muziba",
    "path": [
      "size"
    ],
    "before": [
      80.0,
      43.61,
      16.4
    ],
    "after": [
      78.0,
      43.15,
      53.92
    ]
  }
]
$changes$::jsonb;
  pos integer;
  field_path text[];
  pack jsonb := $catalogue$
{
  "finishes": [
    {
      "id": "carmine",
      "color": "#922d40",
      "active": true,
      "texture": "plain",
      "accent": "#ffffff",
      "cents": 0,
      "name": {
        "en": "Carmine",
        "lv": "Karmīnsarkans",
        "ru": "Карминовый",
        "pl": "Karmin",
        "uk": "Карміновий"
      }
    },
    {
      "id": "amber",
      "color": "#b97236",
      "active": true,
      "texture": "plain",
      "accent": "#ffffff",
      "cents": 0,
      "name": {
        "en": "Burnt amber",
        "lv": "Tumšs dzintars",
        "ru": "Тёмный янтарь",
        "pl": "Ciemny bursztyn",
        "uk": "Темний бурштин"
      }
    }
  ],
  "pieces": [
    {
      "id": "58_Raksti",
      "name": {
        "en": "Saule · Sun tray",
        "lv": "Saule · Saules paplāte",
        "ru": "Saule · Поднос-солнце",
        "pl": "Saule · Słoneczna taca",
        "uk": "Saule · Таця-сонце"
      },
      "active": true,
      "cents": 3200,
      "group": "tray",
      "detail": {
        "en": "Twelve rising scallops frame the diamonds of a woven belt. A small sun marks the centre.",
        "lv": "Divpadsmit viļņi apņem austas jostas rombus. Vidū mirdz maza saule.",
        "ru": "Двенадцать волн обрамляют ромбы тканого пояса. В центре маленькое солнце.",
        "pl": "Dwanaście fal otacza romby tkanego pasa. Pośrodku świeci małe słońce.",
        "uk": "Дванадцять хвиль обрамляють ромби тканого пояса. У центрі маленьке сонце."
      },
      "size": [
        226.0,
        226.0,
        20.6
      ],
      "model": "/sets/58_Raksti.glb",
      "image": "/sets/58_Raksti.webp",
      "preview": false,
      "finishes": [],
      "waxes": [],
      "scents": [],
      "candle": false,
      "waxLevel": 0,
      "waxRadius": 0,
      "seats": [
        [
          -48,
          24
        ],
        [
          46,
          25
        ],
        [
          0,
          -55
        ]
      ],
      "deck": 7.6,
      "fits": [
        "59_Mals",
        "60_Cirulis",
        "61_Cimds"
      ]
    },
    {
      "id": "59_Mals",
      "name": {
        "en": "Māls · Belt candle",
        "lv": "Māls · Jostas svece",
        "ru": "Māls · Свеча с поясом",
        "pl": "Māls · Świeca z pasem",
        "uk": "Māls · Свічка з поясом"
      },
      "active": true,
      "cents": 2400,
      "group": "light",
      "detail": {
        "en": "A raised band of lozenges circles a rounded vessel inspired by Latgale pottery. Choose wax and fragrance for the insert.",
        "lv": "Reljefa rombu josla apvij apaļo trauku, ko iedvesmojusi Latgales keramika. Izvēlies sveces vasku un aromātu.",
        "ru": "Пояс рельефных ромбов огибает сосуд в духе латгальской керамики. Выберите воск и аромат.",
        "pl": "Wypukły pas rombów otacza naczynie inspirowane ceramiką Łatgalii. Wybierz wosk i zapach.",
        "uk": "Пояс рельєфних ромбів огортає посудину в дусі латгальської кераміки. Виберіть віск і аромат."
      },
      "size": [
        80.1,
        80.1,
        71.0
      ],
      "model": "/sets/59_Mals.glb",
      "image": "/sets/59_Mals.webp",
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
      "id": "60_Cirulis",
      "name": {
        "en": "Cīrulis · Lark stem holder",
        "lv": "Cīrulis · Sauso ziedu turētājs",
        "ru": "Cīrulis · Жаворонок для сухоцвета",
        "pl": "Cīrulis · Skowronek na suszony kwiat",
        "uk": "Cīrulis · Жайворонок для сухоцвіту"
      },
      "active": true,
      "cents": 1400,
      "group": "green",
      "detail": {
        "en": "Slip a dried grass stem into the tail of this little bird. A star sits inside its wing.",
        "lv": "Ieliec sausu smilgu putniņa astē. Spārnā paslēpta zvaigzne.",
        "ru": "Вставьте сухой колосок в хвост птички. На крыле спрятана звезда.",
        "pl": "Wsuń źdźbło suchej trawy w ogon ptaszka. Na skrzydle kryje się gwiazda.",
        "uk": "Вставте сухий колосок у хвіст пташки. На крилі сховалася зірка."
      },
      "size": [
        72.32,
        34.0,
        63.96
      ],
      "model": "/sets/60_Cirulis.glb",
      "image": "/sets/60_Cirulis.webp",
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
      "id": "61_Cimds",
      "name": {
        "en": "Cimds · Mitten paperweight",
        "lv": "Cimds · Papīra prese",
        "ru": "Cimds · Пресс-папье «Варежка»",
        "pl": "Cimds · Przycisk do papieru",
        "uk": "Cimds · Преспап’є «Рукавичка»"
      },
      "active": true,
      "cents": 1200,
      "group": "desk",
      "detail": {
        "en": "An eight-pointed star and a patterned cuff bring a knitted Latvian mitten to the writing table.",
        "lv": "Astoņstaru zvaigzne un rakstaina aproce atgādina adītu latviešu dūraini.",
        "ru": "Восьмиконечная звезда и узорная манжета напоминают латышскую вязаную варежку.",
        "pl": "Ośmioramienna gwiazda i wzorzysty mankiet przypominają łotewską rękawiczkę z dzianiny.",
        "uk": "Восьмипроменева зірка й візерункова манжета нагадують латиську в’язану рукавичку."
      },
      "size": [
        54.71,
        75.54,
        12.0
      ],
      "model": "/sets/61_Cimds.glb",
      "image": "/sets/61_Cimds.webp",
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
      "id": "62_Orbita",
      "name": {
        "en": "Orbīta · Orbit tray",
        "lv": "Orbīta · Paplāte",
        "ru": "Orbīta · Поднос",
        "pl": "Orbīta · Taca",
        "uk": "Orbīta · Таця"
      },
      "active": true,
      "cents": 3200,
      "group": "tray",
      "detail": {
        "en": "Three raised edges and intersecting orbits trace an asymmetric path around the desk objects.",
        "lv": "Trīs paceltas malas un krustojošās orbītas asimetriski ieskauj galda piederumus.",
        "ru": "Три приподнятых края и пересекающиеся орбиты огибают предметы на столе.",
        "pl": "Trzy uniesione brzegi i przecinające się orbity otaczają przybory na biurku.",
        "uk": "Три підняті краї й орбіти, що перетинаються, огинають настільні речі."
      },
      "size": [
        214.23,
        210.44,
        29.0
      ],
      "model": "/sets/62_Orbita.glb",
      "image": "/sets/62_Orbita.webp",
      "preview": false,
      "finishes": [],
      "waxes": [],
      "scents": [],
      "candle": false,
      "waxLevel": 0,
      "waxRadius": 0,
      "seats": [
        [
          -54,
          4
        ],
        [
          40,
          47
        ],
        [
          29,
          -46
        ]
      ],
      "deck": 7.6,
      "fits": [
        "63_Virpe",
        "64_Stabules",
        "65_Vilnis"
      ]
    },
    {
      "id": "63_Virpe",
      "name": {
        "en": "Virpe · Twist candle",
        "lv": "Virpe · Vītā svece",
        "ru": "Virpe · Витая свеча",
        "pl": "Virpe · Skręcona świeca",
        "uk": "Virpe · Вита свічка"
      },
      "active": true,
      "cents": 2400,
      "group": "light",
      "detail": {
        "en": "A soft square turns as it rises to a sloping lip. Choose wax and scent for the removable insert.",
        "lv": "Noapaļots kvadrāts savijas līdz slīpai malai. Izvēlies vasku un aromātu izņemamai svecei.",
        "ru": "Скруглённый квадрат закручивается к наклонному краю. Выберите воск и аромат сменной свечи.",
        "pl": "Zaokrąglony kwadrat skręca się ku skośnej krawędzi. Wybierz wosk i zapach wkładu.",
        "uk": "Заокруглений квадрат закручується до похилого краю. Виберіть віск і аромат змінної свічки."
      },
      "size": [
        83.4,
        83.4,
        80.0
      ],
      "model": "/sets/63_Virpe.glb",
      "image": "/sets/63_Virpe.webp",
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
      "id": "64_Stabules",
      "name": {
        "en": "Stabules · Pen trio",
        "lv": "Stabules · Zīmuļu turētājs",
        "ru": "Stabules · Тройная карандашница",
        "pl": "Stabules · Potrójny stojak na ołówki",
        "uk": "Stabules · Потрійна підставка для олівців"
      },
      "active": true,
      "cents": 1400,
      "group": "desk",
      "detail": {
        "en": "Three pipes rise to different heights for a pencil, brush and favourite pen.",
        "lv": "Trīs dažāda augstuma caurulītes zīmulim, otai un mīļākajai pildspalvai.",
        "ru": "Три трубки разной высоты для карандаша, кисти и любимой ручки.",
        "pl": "Trzy rurki różnej wysokości na ołówek, pędzel i ulubione pióro.",
        "uk": "Три трубки різної висоти для олівця, пензля й улюбленої ручки."
      },
      "size": [
        64.1,
        61.1,
        87.0
      ],
      "model": "/sets/64_Stabules.glb",
      "image": "/sets/64_Stabules.webp",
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
      "id": "65_Vilnis",
      "name": {
        "en": "Vilnis · Phone cradle",
        "lv": "Vilnis · Tālruņa statīvs",
        "ru": "Vilnis · Подставка для телефона",
        "pl": "Vilnis · Stojak na telefon",
        "uk": "Vilnis · Підставка для телефона"
      },
      "active": true,
      "cents": 1200,
      "group": "desk",
      "detail": {
        "en": "A curved crest supports a phone. An open notch divides the front lip. Check case thickness before ordering.",
        "lv": "Izliekta mala balsta tālruni. Priekšpusē ir izgriezums. Pirms pasūtīšanas pārbaudi vāciņa biezumu.",
        "ru": "Изогнутый гребень поддерживает телефон. Спереди есть выемка. Уточните толщину чехла перед заказом.",
        "pl": "Zakrzywiony grzbiet podpiera telefon. Z przodu jest wycięcie. Przed zamówieniem sprawdź grubość etui.",
        "uk": "Вигнутий гребінь підтримує телефон. Спереду є виїмка. Перевірте товщину чохла перед замовленням."
      },
      "size": [
        61.0,
        59.3,
        54.57
      ],
      "model": "/sets/65_Vilnis.glb",
      "image": "/sets/65_Vilnis.webp",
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
      "id": "raksti",
      "name": {
        "en": "Raksti · Latvian Heritage",
        "lv": "Raksti · Latviešu mantojums",
        "ru": "Raksti · Латышское наследие",
        "pl": "Raksti · Łotewskie dziedzictwo",
        "uk": "Raksti · Латиська спадщина"
      },
      "image": "/sets/raksti.webp",
      "active": true,
      "lines": [
        {
          "piece": "58_Raksti",
          "finish": "natural-white"
        },
        {
          "piece": "59_Mals",
          "finish": "carmine",
          "wax": "soy",
          "scent": "none"
        },
        {
          "piece": "60_Cirulis",
          "finish": "natural-white"
        },
        {
          "piece": "61_Cimds",
          "finish": "carmine"
        }
      ]
    },
    {
      "id": "orbita",
      "name": {
        "en": "Orbīta · Designer’s desk",
        "lv": "Orbīta · Dizainera galds",
        "ru": "Orbīta · Стол дизайнера",
        "pl": "Orbīta · Biurko projektanta",
        "uk": "Orbīta · Стіл дизайнера"
      },
      "image": "/sets/orbita.webp",
      "active": true,
      "lines": [
        {
          "piece": "62_Orbita",
          "finish": "black"
        },
        {
          "piece": "63_Virpe",
          "finish": "natural-white",
          "wax": "soy",
          "scent": "none"
        },
        {
          "piece": "64_Stabules",
          "finish": "amber"
        },
        {
          "piece": "65_Vilnis",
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
  FOR item IN SELECT value FROM jsonb_array_elements(edits) LOOP
    SELECT ord-1 INTO pos FROM jsonb_array_elements(doc->'pieces') WITH ORDINALITY AS p(piece,ord)
      WHERE piece->>'id'=item->>'id';
    IF pos IS NULL THEN CONTINUE; END IF;
    field_path := ARRAY['pieces',pos::text] || ARRAY(SELECT jsonb_array_elements_text(item->'path'));
    IF (doc #> field_path) = (item->'before') THEN
      doc := jsonb_set(doc, field_path, item->'after', false);
    END IF;
  END LOOP;
  FOREACH bucket IN ARRAY ARRAY['finishes','pieces','presets'] LOOP
    FOR item IN SELECT value FROM jsonb_array_elements(pack->bucket) LOOP
      IF EXISTS (SELECT 1 FROM jsonb_array_elements(doc->bucket) AS old
                 WHERE old->>'id'=item->>'id') THEN CONTINUE; END IF;
      IF jsonb_array_length(doc->bucket) >= (CASE WHEN bucket='pieces' THEN 300 WHEN bucket='finishes' THEN 80 ELSE 24 END) THEN
        RAISE EXCEPTION 'Raksti and Orbīta require room in the set studio % list', bucket;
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
