-- Match each factory value independently. Preserve translations and dimensions edited in the shop.
-- Models keep the existing asset paths and order IDs, including the four legacy collection IDs.
DO $release$
DECLARE
  edits jsonb := $changes$
[
  {"bucket": "pieces", "id": "34_Kolonna_Classic", "path": ["size"], "before": [92.03, 92.59, 70], "after": [91.06, 91.08, 70.0]},
  {"bucket": "pieces", "id": "21_Skaldne_Modern", "path": ["size"], "before": [106.53, 113.42, 71], "after": [107.64, 112.66, 71.0]},
  {"bucket": "pieces", "id": "11_Ausma_Classic", "path": ["size"], "before": [83.81, 80.76, 43], "after": [80.7, 80.76, 42.99]},
  {"bucket": "pieces", "id": "11_Ausma_Modern", "path": ["size"], "before": [86.58, 86.6, 42.7], "after": [85.7, 85.7, 42.45]},
  {"bucket": "pieces", "id": "12_Kapa_Classic", "path": ["size"], "before": [107.57, 90.98, 29.61], "after": [105.96, 89.34, 29.68]},
  {"bucket": "pieces", "id": "12_Kapa_Modern", "path": ["size"], "before": [112.55, 94.6, 27.65], "after": [110.85, 92.86, 27.87]},
  {"bucket": "pieces", "id": "39_Rita_Classic", "path": ["size"], "before": [132, 132.13, 154], "after": [194.6, 180.0, 197.8]},
  {"bucket": "pieces", "id": "39_Rita_Classic", "path": ["detail", "en"], "before": "Table lamp study · unpowered prototype", "after": "A fluted cast base with four interchangeable shades. Designed for a 5 V USB LED strip with an external controller. Dimensions include the shade."},
  {"bucket": "pieces", "id": "39_Rita_Classic", "path": ["detail", "lv"], "before": "Galda lampas makets bez elektrības", "after": "Rievota lieta pamatne un četri maināmi abažūri. Paredzēta 5 V USB LED lentei ar ārēju vadības bloku. Izmēri norādīti kopā ar abažūru."},
  {"bucket": "pieces", "id": "39_Rita_Classic", "path": ["detail", "ru"], "before": "Макет настольной лампы без подключения", "after": "Литое основание с каннелюрами и четыре сменных абажура. Проект под светодиодную ленту 5 В с питанием от USB и внешним контроллером. Размеры указаны с абажуром."},
  {"bucket": "pieces", "id": "39_Rita_Classic", "path": ["detail", "pl"], "before": "Prototyp lampy stołowej bez zasilania", "after": "Odlewana podstawa z pionowymi żłobieniami i cztery wymienne abażury. Projekt na taśmę LED 5 V zasilaną przez USB, z zewnętrznym sterownikiem. Wymiary z abażurem."},
  {"bucket": "pieces", "id": "39_Rita_Classic", "path": ["detail", "uk"], "before": "Макет настільної лампи без живлення", "after": "Лита основа з канелюрами та чотири змінні абажури. Проєкт під світлодіодну стрічку 5 В із живленням від USB та зовнішнім контролером. Розміри вказано з абажуром."},
  {"bucket": "pieces", "id": "40_Prizma_Modern", "path": ["size"], "before": [140.33, 137.94, 128], "after": [143.5, 142.1, 203.0]},
  {"bucket": "pieces", "id": "40_Prizma_Modern", "path": ["detail", "en"], "before": "Table lamp study · unpowered prototype", "after": "A low, faceted cast base with four interchangeable shades. Designed for a 5 V USB LED strip with an external controller. Dimensions include the shade."},
  {"bucket": "pieces", "id": "40_Prizma_Modern", "path": ["detail", "lv"], "before": "Galda lampas makets bez elektrības", "after": "Zema, šķautņaina lieta pamatne un četri maināmi abažūri. Paredzēta 5 V USB LED lentei ar ārēju vadības bloku. Izmēri norādīti kopā ar abažūru."},
  {"bucket": "pieces", "id": "40_Prizma_Modern", "path": ["detail", "ru"], "before": "Макет настольной лампы без подключения", "after": "Низкое литое основание с мягкими гранями и четыре сменных абажура. Проект под светодиодную ленту 5 В с питанием от USB и внешним контроллером. Размеры указаны с абажуром."},
  {"bucket": "pieces", "id": "40_Prizma_Modern", "path": ["detail", "pl"], "before": "Prototyp lampy stołowej bez zasilania", "after": "Niska, wielopłaszczyznowa podstawa odlewana i cztery wymienne abażury. Projekt na taśmę LED 5 V zasilaną przez USB, z zewnętrznym sterownikiem. Wymiary z abażurem."},
  {"bucket": "pieces", "id": "40_Prizma_Modern", "path": ["detail", "uk"], "before": "Макет настільної лампи без живлення", "after": "Низька лита основа з м’якими гранями та чотири змінні абажури. Проєкт під світлодіодну стрічку 5 В із живленням від USB та зовнішнім контролером. Розміри вказано з абажуром."},
  {"bucket": "pieces", "id": "35_Trilis_Classic", "path": ["size"], "before": [230.21, 229.67, 24.65], "after": [227.87, 227.34, 24.6]},
  {"bucket": "pieces", "id": "36_Sturis_Modern", "path": ["size"], "before": [239.4, 225.02, 22.2], "after": [237.28, 222.28, 22.15]},
  {"bucket": "pieces", "id": "37_Rozete_Classic", "path": ["size"], "before": [236, 236, 24.65], "after": [233.66, 233.66, 24.6]},
  {"bucket": "pieces", "id": "38_Rezgis_Modern", "path": ["size"], "before": [239.4, 239.84, 22.2], "after": [237.38, 237.38, 22.15]},
  {"bucket": "pieces", "id": "30_Ovala_Classic", "path": ["size"], "before": [218.39, 118.71, 22.76], "after": [216.72, 116.78, 22.7]},
  {"bucket": "pieces", "id": "31_Mala_Modern", "path": ["size"], "before": [218.31, 118.34, 21.5], "after": [217.58, 117.58, 21.5]},
  {"bucket": "pieces", "id": "41_Saule_Gift", "path": ["size"], "before": [81.7, 81.7, 21], "after": [81.64, 81.64, 20.78]},
  {"bucket": "pieces", "id": "42_Sils_Gift", "path": ["size"], "before": [78, 27.45, 36.5], "after": [78.0, 25.91, 36.5]},
  {"bucket": "pieces", "id": "43_Bastions_Gift", "path": ["size"], "before": [78.9, 78.9, 22.9], "after": [78.5, 78.5, 22.86]},
  {"bucket": "pieces", "id": "44_Tilts_Gift", "path": ["size"], "before": [83.97, 27.45, 29.6], "after": [84.0, 25.91, 29.59]},
  {"bucket": "pieces", "id": "45_Majup_Gift", "path": ["size"], "before": [76.98, 27.45, 39.61], "after": [77.0, 25.91, 39.26]},
  {"bucket": "pieces", "id": "46_Sirds_Gift", "path": ["size"], "before": [91.2, 87.17, 16], "after": [87.36, 83.09, 15.98]},
  {"bucket": "pieces", "id": "47_Kopa_Gift", "path": ["size"], "before": [63, 38, 53], "after": [62.94, 37.9, 53.0]},
  {"bucket": "pieces", "id": "26_Lilija_Classic", "path": ["size"], "before": [112.28, 112.99, 184], "after": [106.0, 106.0, 184.0]},
  {"bucket": "pieces", "id": "27_Loks_Modern", "path": ["size"], "before": [124.1, 58.39, 166], "after": [123.91, 58.31, 166.0]},
  {"bucket": "pieces", "id": "28_Mals_Classic", "path": ["size"], "before": [138.4, 138.4, 114], "after": [138.32, 138.32, 114.0]},
  {"bucket": "pieces", "id": "29_Suna_Modern", "path": ["size"], "before": [136.87, 136.89, 94], "after": [133.36, 133.36, 94.0]},
  {"bucket": "pieces", "id": "05_Asns_Classic", "path": ["size"], "before": [85.54, 85.66, 64], "after": [85.78, 85.78, 64.0]},
  {"bucket": "pieces", "id": "05_Asns_Modern", "path": ["size"], "before": [115.08, 112.69, 64], "after": [115.22, 112.72, 64.0]},
  {"bucket": "pieces", "id": "04_Aka_Classic", "path": ["size"], "before": [129.76, 86.58, 74.19], "after": [127.37, 86.08, 74.02]},
  {"bucket": "pieces", "id": "04_Aka_Modern", "path": ["size"], "before": [117.6, 58.06, 97.82], "after": [115.91, 56.08, 97.5]},
  {"bucket": "pieces", "id": "13_Gadi_Classic", "path": ["size"], "before": [111.07, 111.46, 13.22], "after": [110.23, 110.2, 13.19]},
  {"bucket": "pieces", "id": "13_Gadi_Modern", "path": ["size"], "before": [114.37, 114.43, 13.22], "after": [113.45, 113.45, 13.2]},
  {"bucket": "pieces", "id": "03_Lapa_Classic", "path": ["size"], "before": [155.01, 104.8, 21.24], "after": [154.04, 104.39, 21.16]},
  {"bucket": "pieces", "id": "03_Lapa_Modern", "path": ["size"], "before": [156.03, 110.15, 21.24], "after": [156.01, 109.86, 21.0]},
  {"bucket": "pieces", "id": "14_Vilnis_Classic", "path": ["size"], "before": [142, 117.86, 24.08], "after": [141.06, 115.73, 23.21]},
  {"bucket": "pieces", "id": "14_Vilnis_Modern", "path": ["size"], "before": [142.23, 91.15, 24.08], "after": [141.11, 87.28, 23.21]},
  {"bucket": "pieces", "id": "02_Meldri_Classic", "path": ["size"], "before": [94.27, 58.03, 69], "after": [92.85, 56.89, 69.0]},
  {"bucket": "pieces", "id": "02_Meldri_Modern", "path": ["size"], "before": [110.85, 83.7, 69], "after": [108.18, 78.38, 69.0]},
  {"bucket": "pieces", "id": "04_Vainags_Classic", "path": ["size"], "before": [88.96, 87.06, 82.09], "after": [87.18, 86.91, 81.71]},
  {"bucket": "pieces", "id": "04_Vainags_Modern", "path": ["size"], "before": [93.57, 93.92, 82.7], "after": [94.07, 94.07, 82.36]},
  {"bucket": "pieces", "id": "06_Laiva_Classic", "path": ["size"], "before": [168.14, 70.87, 34.45], "after": [166.35, 68.86, 33.85]},
  {"bucket": "pieces", "id": "06_Laiva_Modern", "path": ["size"], "before": [179.75, 75.69, 24.14], "after": [178.24, 74.57, 23.94]},
  {"bucket": "pieces", "id": "09_Kroka_Classic", "path": ["size"], "before": [117.73, 56.19, 78], "after": [117.03, 55.03, 77.6]},
  {"bucket": "pieces", "id": "09_Kroka_Modern", "path": ["size"], "before": [117.73, 76.04, 64.7], "after": [116.86, 75.15, 63.07]},
  {"bucket": "pieces", "id": "03_Dzirnas_Classic", "path": ["size"], "before": [101.88, 101.87, 45], "after": [101.54, 101.54, 45.0]},
  {"bucket": "pieces", "id": "03_Dzirnas_Modern", "path": ["size"], "before": [109.96, 109.96, 45], "after": [109.48, 109.48, 45.0]},
  {"bucket": "pieces", "id": "08_Stelles_Classic", "path": ["size"], "before": [121.68, 61.31, 34.81], "after": [121.26, 58.2, 32.03]},
  {"bucket": "pieces", "id": "08_Stelles_Modern", "path": ["size"], "before": [84.26, 50.28, 30.63], "after": [83.78, 49.76, 30.96]},
  {"bucket": "pieces", "id": "01_Kokle_Classic", "path": ["size"], "before": [185.2, 76.15, 37.3], "after": [184.34, 75.13, 36.95]},
  {"bucket": "pieces", "id": "01_Kokle_Modern", "path": ["size"], "before": [200.95, 97.67, 40.29], "after": [198.97, 93.91, 40.05]},
  {"bucket": "pieces", "id": "06_Sakta_Classic", "path": ["size"], "before": [77.61, 80.09, 40.5], "after": [76.34, 74.47, 40.43]},
  {"bucket": "pieces", "id": "06_Sakta_Modern", "path": ["size"], "before": [103.18, 90.86, 54.92], "after": [102.41, 84.1, 51.25]},
  {"bucket": "pieces", "id": "07_Josta_Classic", "path": ["size"], "before": [136.42, 81.79, 101.76], "after": [134.35, 79.57, 101.56]},
  {"bucket": "pieces", "id": "07_Josta_Modern", "path": ["size"], "before": [98.8, 73.25, 88.76], "after": [97.01, 71.06, 88.36]},
  {"bucket": "pieces", "id": "10_Pults_Classic", "path": ["size"], "before": [124.97, 55.57, 80.24], "after": [123.24, 54.29, 79.69]},
  {"bucket": "pieces", "id": "10_Pults_Modern", "path": ["size"], "before": [150.11, 78.71, 75.93], "after": [147.75, 76.05, 79.98]},
  {"bucket": "pieces", "id": "48_Daugavpils", "path": ["size"], "before": [224.0, 222.0, 23.63], "after": [223.51, 221.51, 23.63]},
  {"bucket": "pieces", "id": "49_Dinaburga", "path": ["size"], "before": [81.14, 81.26, 76.64], "after": [80.41, 79.8, 76.53]},
  {"bucket": "pieces", "id": "50_Varti", "path": ["size"], "before": [77.0, 34.8, 62.4], "after": [77.0, 34.63, 62.39]},
  {"bucket": "pieces", "id": "51_Valnis", "path": ["size"], "before": [79.0, 79.0, 28.0], "after": [78.32, 78.32, 28.0]},
  {"bucket": "pieces", "id": "52_Loki", "path": ["size"], "before": [78.0, 28.0, 36.0], "after": [78.0, 27.87, 36.0]},
  {"bucket": "pieces", "id": "62_Orbita", "path": ["size"], "before": [214.23, 210.44, 29.0], "after": [213.74, 209.95, 28.97]},
  {"bucket": "pieces", "id": "63_Virpe", "path": ["size"], "before": [83.4, 83.4, 80.0], "after": [82.67, 82.67, 79.97]},
  {"bucket": "pieces", "id": "64_Stabules", "path": ["size"], "before": [64.1, 61.1, 87.0], "after": [62.67, 59.66, 86.92]},
  {"bucket": "pieces", "id": "65_Vilnis", "path": ["size"], "before": [61.0, 59.3, 54.57], "after": [61.92, 59.16, 54.05]},
  {"bucket": "pieces", "id": "58_Raksti", "path": ["size"], "before": [226.34, 148.68, 15.3], "after": [225.77, 148.11, 15.3]},
  {"bucket": "pieces", "id": "59_Mals", "path": ["size"], "before": [77.8, 77.8, 68.76], "after": [77.55, 77.55, 68.68]},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["size"], "before": [46.8, 46.8, 79.6], "after": [46.62, 46.62, 79.38]},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["size"], "before": [35.86, 35.86, 13.64], "after": [35.88, 35.88, 13.5]},
  {"bucket": "pieces", "id": "53_TuUnEs", "path": ["size"], "before": [226.0, 219.99, 22.3], "after": [225.52, 219.5, 22.11]},
  {"bucket": "pieces", "id": "54_Roze", "path": ["size"], "before": [82.28, 83.4, 72.75], "after": [82.32, 82.73, 72.58]},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["size"], "before": [76.0, 30.25, 42.1], "after": [76.0, 25.89, 42.05]},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["detail", "en"], "before": "Slip a note or photograph into the envelope. Its raised heart seal has a hand-painted carmine finish.", "after": "Slip a note or photograph into the envelope. A heart is engraved in the hand-painted carmine seal."},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["detail", "lv"], "before": "Ieliec aploksnē zīmīti vai foto. Reljefo sirds zīmogu ar roku krāso karmīnsarkanu.", "after": "Aploksnē ievieto zīmīti vai fotogrāfiju. Ar roku karmīnsarkani krāsotajā zīmogā iegravēta sirds."},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["detail", "ru"], "before": "Вставьте записку или фотографию в конверт. Рельефная печать с сердцем вручную окрашена кармином.", "after": "Вставьте в конверт записку или фотографию. На печати выгравировано сердце, сама печать вручную окрашена кармином."},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["detail", "pl"], "before": "Wsuń liścik lub zdjęcie do koperty. Wypukła pieczęć z sercem jest ręcznie malowana karminem.", "after": "Wsuń do koperty liścik lub zdjęcie. W ręcznie malowanej karminowej pieczęci wygrawerowano serce."},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["detail", "uk"], "before": "Вставте записку або фото в конверт. Рельєфну печатку із серцем вручну пофарбовано карміном.", "after": "Вставте в конверт записку або фотографію. На печатці вигравіювано серце, саму печатку вручну пофарбовано карміном."},
  {"bucket": "pieces", "id": "56_Sirsnina", "path": ["size"], "before": [71.3, 69.41, 26.5], "after": [73.98, 72.01, 26.5]},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["size"], "before": [71.3, 69.41, 23.66], "after": [67.62, 65.65, 22.67]}
]
$changes$::jsonb;
  doc jsonb;
  original jsonb;
  item jsonb;
  pos integer;
  field_path text[];
BEGIN
  SELECT value INTO STRICT doc FROM set_studio WHERE key='balticReliefStudio' FOR UPDATE;
  original := doc;
  FOR item IN SELECT value FROM jsonb_array_elements(edits) LOOP
    SELECT ord-1 INTO pos FROM jsonb_array_elements(doc->'pieces') WITH ORDINALITY AS p(elem,ord)
      WHERE elem->>'id'=item->>'id';
    IF pos IS NULL THEN CONTINUE; END IF;
    field_path := ARRAY['pieces',pos::text] || ARRAY(SELECT jsonb_array_elements_text(item->'path'));
    IF (doc #> field_path) = (item->'before') THEN
      doc := jsonb_set(doc, field_path, item->'after', false);
    END IF;
  END LOOP;
  IF doc IS DISTINCT FROM original THEN
    UPDATE set_studio SET value=doc || jsonb_build_object('revision',(doc->>'revision')::int+1),
      updated_at=now() WHERE key='balticReliefStudio';
  END IF;
END
$release$;
