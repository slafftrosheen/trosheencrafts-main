-- Match each old default separately to retain custom copy, prices and availability.
-- The four replacement helpers keep the internal IDs used in orders and admin presets.
DO $release$
DECLARE
  edits jsonb := $changes$
[
  {"bucket": "pieces", "id": "58_Raksti", "path": ["name", "en"], "before": "Saule · Sun tray", "after": "Latvija · Map tray"},
  {"bucket": "pieces", "id": "58_Raksti", "path": ["name", "lv"], "before": "Saule · Saules paplāte", "after": "Latvija · Latvijas formas paplāte"},
  {"bucket": "pieces", "id": "58_Raksti", "path": ["name", "ru"], "before": "Saule · Поднос-солнце", "after": "Latvija · Поднос в форме Латвии"},
  {"bucket": "pieces", "id": "58_Raksti", "path": ["name", "pl"], "before": "Saule · Słoneczna taca", "after": "Latvija · Taca w kształcie Łotwy"},
  {"bucket": "pieces", "id": "58_Raksti", "path": ["name", "uk"], "before": "Saule · Таця-сонце", "after": "Latvija · Таця у формі Латвії"},
  {"bucket": "pieces", "id": "58_Raksti", "path": ["detail", "en"], "before": "Twelve rising scallops frame the diamonds of a woven belt. A small sun marks the centre.", "after": "Follow the coast around the Gulf of Riga. The crown vase sits in Kurzeme, the candle in the east and the daisy between them."},
  {"bucket": "pieces", "id": "58_Raksti", "path": ["detail", "lv"], "before": "Divpadsmit viļņi apņem austas jostas rombus. Vidū mirdz maza saule.", "after": "Seko Rīgas līča piekrastei. Vainaga vāzīte atrodas Kurzemē, svece austrumos, bet pīpene starp tām."},
  {"bucket": "pieces", "id": "58_Raksti", "path": ["detail", "ru"], "before": "Двенадцать волн обрамляют ромбы тканого пояса. В центре маленькое солнце.", "after": "Очертания Рижского залива разделяют вазочку в Курземе и свечу на востоке. Между ними цветёт ромашка."},
  {"bucket": "pieces", "id": "58_Raksti", "path": ["detail", "pl"], "before": "Dwanaście fal otacza romby tkanego pasa. Pośrodku świeci małe słońce.", "after": "Brzeg Zatoki Ryskiej oddziela wazonik w Kurlandii od świecy na wschodzie. Między nimi kwitnie margerytka."},
  {"bucket": "pieces", "id": "58_Raksti", "path": ["detail", "uk"], "before": "Дванадцять хвиль обрамляють ромби тканого пояса. У центрі маленьке сонце.", "after": "Обриси Ризької затоки відділяють вазочку в Курземе від свічки на сході. Між ними квітне ромашка."},
  {"bucket": "pieces", "id": "58_Raksti", "path": ["size"], "before": [226.0, 226.0, 20.6], "after": [226.34, 148.68, 15.3]},
  {"bucket": "pieces", "id": "58_Raksti", "path": ["seats"], "before": [[-48, 24], [46, 25], [0, -55]], "after": [[48, -3], [-66, 5], [-11.5, -12]]},
  {"bucket": "pieces", "id": "59_Mals", "path": ["name", "en"], "before": "Māls · Belt candle", "after": "Māls · Morning star candle"},
  {"bucket": "pieces", "id": "59_Mals", "path": ["name", "lv"], "before": "Māls · Jostas svece", "after": "Māls · Ausekļa svece"},
  {"bucket": "pieces", "id": "59_Mals", "path": ["name", "ru"], "before": "Māls · Свеча с поясом", "after": "Māls · Свеча с утренней звездой"},
  {"bucket": "pieces", "id": "59_Mals", "path": ["name", "pl"], "before": "Māls · Świeca z pasem", "after": "Māls · Świeca z gwiazdą poranną"},
  {"bucket": "pieces", "id": "59_Mals", "path": ["name", "uk"], "before": "Māls · Свічка з поясом", "after": "Māls · Свічка з ранковою зіркою"},
  {"bucket": "pieces", "id": "59_Mals", "path": ["detail", "en"], "before": "A raised band of lozenges circles a rounded vessel inspired by Latgale pottery. Choose wax and fragrance for the insert.", "after": "Stars and diamonds wrap around a softly fluted vessel. Choose wax and fragrance for the removable candle."},
  {"bucket": "pieces", "id": "59_Mals", "path": ["detail", "lv"], "before": "Reljefa rombu josla apvij apaļo trauku, ko iedvesmojusi Latgales keramika. Izvēlies sveces vasku un aromātu.", "after": "Ausekļi un rombi apvij rievoto trauku. Izņemamajai svecei izvēlies vasku un aromātu."},
  {"bucket": "pieces", "id": "59_Mals", "path": ["detail", "ru"], "before": "Пояс рельефных ромбов огибает сосуд в духе латгальской керамики. Выберите воск и аромат.", "after": "Звёзды и ромбы украшают рельефный сосуд. Выберите воск и аромат для сменной свечи."},
  {"bucket": "pieces", "id": "59_Mals", "path": ["detail", "pl"], "before": "Wypukły pas rombów otacza naczynie inspirowane ceramiką Łatgalii. Wybierz wosk i zapach.", "after": "Gwiazdy i romby oplatają żłobione naczynie. Wybierz wosk i zapach wymiennej świecy."},
  {"bucket": "pieces", "id": "59_Mals", "path": ["detail", "uk"], "before": "Пояс рельєфних ромбів огортає посудину в дусі латгальської кераміки. Виберіть віск і аромат.", "after": "Зірки й ромби прикрашають рельєфну посудину. Виберіть віск і аромат для змінної свічки."},
  {"bucket": "pieces", "id": "59_Mals", "path": ["size"], "before": [80.1, 80.1, 71.0], "after": [77.8, 77.8, 68.76]},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["name", "en"], "before": "Cīrulis · Lark stem holder", "after": "Vainags · Crown vase"},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["name", "lv"], "before": "Cīrulis · Sauso ziedu turētājs", "after": "Vainags · Vāzīte"},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["name", "ru"], "before": "Cīrulis · Жаворонок для сухоцвета", "after": "Vainags · Вазочка-венок"},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["name", "pl"], "before": "Cīrulis · Skowronek na suszony kwiat", "after": "Vainags · Wazonik z wiankiem"},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["name", "uk"], "before": "Cīrulis · Жайворонок для сухоцвіту", "after": "Vainags · Вазочка-вінок"},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["detail", "en"], "before": "Slip a dried grass stem into the tail of this little bird. A star sits inside its wing.", "after": "The folds of a festive skirt rise to a little crown. Slip one dried meadow stem into the neck."},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["detail", "lv"], "before": "Ieliec sausu smilgu putniņa astē. Spārnā paslēpta zvaigzne.", "after": "Svētku brunču krokas pārtop mazā vainagā. Vāzītē ieliec vienu sausu pļavas smilgu."},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["detail", "ru"], "before": "Вставьте сухой колосок в хвост птички. На крыле спрятана звезда.", "after": "Складки праздничной юбки переходят в маленький венок. Поставьте в вазочку один сухой колосок."},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["detail", "pl"], "before": "Wsuń źdźbło suchej trawy w ogon ptaszka. Na skrzydle kryje się gwiazda.", "after": "Fałdy odświętnej spódnicy przechodzą w mały wianek. Wstaw do wazonika źdźbło suszonej trawy."},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["detail", "uk"], "before": "Вставте сухий колосок у хвіст пташки. На крилі сховалася зірка.", "after": "Складки святкової спідниці переходять у маленький вінок. Поставте у вазочку один сухий колосок."},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["size"], "before": [72.32, 34.0, 63.96], "after": [46.8, 46.8, 79.6]},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["model"], "before": "/sets/60_Cirulis.glb", "after": "/sets/60_Vainags.glb"},
  {"bucket": "pieces", "id": "60_Cirulis", "path": ["image"], "before": "/sets/60_Cirulis.webp", "after": "/sets/60_Vainags.webp"},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["name", "en"], "before": "Cimds · Mitten paperweight", "after": "Pīpene · Daisy stud dish"},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["name", "lv"], "before": "Cimds · Papīra prese", "after": "Pīpene · Trauciņš auskariem"},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["name", "ru"], "before": "Cimds · Пресс-папье «Варежка»", "after": "Pīpene · Ромашка для серёг"},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["name", "pl"], "before": "Cimds · Przycisk do papieru", "after": "Pīpene · Margerytka na kolczyki"},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["name", "uk"], "before": "Cimds · Преспап’є «Рукавичка»", "after": "Pīpene · Ромашка для сережок"},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["group"], "before": "desk", "after": "gift"},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["detail", "en"], "before": "An eight-pointed star and a patterned cuff bring a knitted Latvian mitten to the writing table.", "after": "A tiny meadow daisy with twelve rounded petals and a hollow just big enough for a pair of small studs."},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["detail", "lv"], "before": "Astoņstaru zvaigzne un rakstaina aproce atgādina adītu latviešu dūraini.", "after": "Maza pļavas pīpene ar divpadsmit ziedlapiņām un iedobi maziem auskariem."},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["detail", "ru"], "before": "Восьмиконечная звезда и узорная манжета напоминают латышскую вязаную варежку.", "after": "Луговая ромашка с двенадцатью лепестками и углублением для пары маленьких пусет."},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["detail", "pl"], "before": "Ośmioramienna gwiazda i wzorzysty mankiet przypominają łotewską rękawiczkę z dzianiny.", "after": "Łąkowa margerytka o dwunastu płatkach z wgłębieniem na drobne kolczyki."},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["detail", "uk"], "before": "Восьмипроменева зірка й візерункова манжета нагадують латиську в’язану рукавичку.", "after": "Лугова ромашка з дванадцятьма пелюстками й заглибленням для пари маленьких сережок."},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["size"], "before": [54.71, 75.54, 12.0], "after": [35.86, 35.86, 13.64]},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["model"], "before": "/sets/61_Cimds.glb", "after": "/sets/61_Pipene.glb"},
  {"bucket": "pieces", "id": "61_Cimds", "path": ["image"], "before": "/sets/61_Cimds.webp", "after": "/sets/61_Pipene.webp"},
  {"bucket": "presets", "id": "raksti", "path": ["lines"], "before": [{"piece": "58_Raksti", "finish": "natural-white"}, {"piece": "59_Mals", "finish": "carmine", "wax": "soy", "scent": "none"}, {"piece": "60_Cirulis", "finish": "natural-white"}, {"piece": "61_Cimds", "finish": "carmine"}], "after": [{"piece": "58_Raksti", "finish": "carmine"}, {"piece": "59_Mals", "finish": "natural-white", "wax": "soy", "scent": "none"}, {"piece": "60_Cirulis", "finish": "natural-white"}, {"piece": "61_Cimds", "finish": "amber"}]},
  {"bucket": "pieces", "id": "53_TuUnEs", "path": ["name", "en"], "before": "Tu un es · Heart tray", "after": "Tu un es · Pearl heart tray"},
  {"bucket": "pieces", "id": "53_TuUnEs", "path": ["name", "lv"], "before": "Tu un es · Sirds paplāte", "after": "Tu un es · Sirds paplāte ar pērlītēm"},
  {"bucket": "pieces", "id": "53_TuUnEs", "path": ["name", "ru"], "before": "Tu un es · Поднос-сердце", "after": "Tu un es · Поднос-сердце с бусинами"},
  {"bucket": "pieces", "id": "53_TuUnEs", "path": ["name", "pl"], "before": "Tu un es · Taca w kształcie serca", "after": "Tu un es · Taca w kształcie serca z perłowym brzegiem"},
  {"bucket": "pieces", "id": "53_TuUnEs", "path": ["name", "uk"], "before": "Tu un es · Таця у формі серця", "after": "Tu un es · Таця-серце з намистинками"},
  {"bucket": "pieces", "id": "53_TuUnEs", "path": ["detail", "en"], "before": "Two fine lines cross this heart-shaped tray. The Latvian inscription Tu un es means You and me.", "after": "A row of cast pearls follows the heart rim. Tu un es means “You and me” in Latvian."},
  {"bucket": "pieces", "id": "53_TuUnEs", "path": ["detail", "lv"], "before": "Divas smalkas līnijas krustojas uz sirdsveida paplātes ar vārdiem “Tu un es”.", "after": "Sirds formas maliņu rotā lietu pērlīšu virkne un paplāti grezno vārdi “Tu un es”."},
  {"bucket": "pieces", "id": "53_TuUnEs", "path": ["detail", "ru"], "before": "На подносе в форме сердца пересекаются две тонкие линии. Tu un es по-латышски означает «Ты и я».", "after": "Ряд литых бусин повторяет контур сердца. Tu un es по-латышски значит «Ты и я»."},
  {"bucket": "pieces", "id": "53_TuUnEs", "path": ["detail", "pl"], "before": "Dwie cienkie linie przecinają się na tacy w kształcie serca. Łotewski napis Tu un es oznacza „Ty i ja”.", "after": "Rząd odlanych perełek biegnie wzdłuż krawędzi serca. Tu un es po łotewsku znaczy „Ty i ja”."},
  {"bucket": "pieces", "id": "53_TuUnEs", "path": ["detail", "uk"], "before": "На таці у формі серця перетинаються дві тонкі лінії. Латиський напис Tu un es означає «Ти і я».", "after": "Ряд литих намистинок повторює контур серця. Tu un es латиською означає «Ти і я»."},
  {"bucket": "pieces", "id": "53_TuUnEs", "path": ["size"], "before": [226.0, 223.84, 22.82], "after": [226.0, 219.99, 22.3]},
  {"bucket": "pieces", "id": "53_TuUnEs", "path": ["seats"], "before": [[-50, 50], [50, 50], [-43, -35], [43, -35]], "after": [[-51, 47], [49, 38], [-38.5, -35], [38.5, -35]]},
  {"bucket": "pieces", "id": "54_Roze", "path": ["name", "en"], "before": "Roze · Petal candle", "after": "Roze · Rose candle"},
  {"bucket": "pieces", "id": "54_Roze", "path": ["name", "lv"], "before": "Roze · Ziedlapu svece", "after": "Roze · Rozes svece"},
  {"bucket": "pieces", "id": "54_Roze", "path": ["name", "ru"], "before": "Roze · Свеча с лепестками", "after": "Roze · Свеча-роза"},
  {"bucket": "pieces", "id": "54_Roze", "path": ["name", "pl"], "before": "Roze · Świeca z płatkami róży", "after": "Roze · Świeca w kształcie róży"},
  {"bucket": "pieces", "id": "54_Roze", "path": ["name", "uk"], "before": "Roze · Свічка з пелюстками", "after": "Roze · Свічка-троянда"},
  {"bucket": "pieces", "id": "54_Roze", "path": ["detail", "en"], "before": "Twisted rose petals curl around a removable candle. Choose a wax and fragrance for your Valentine.", "after": "Six folds spiral up to a petal rim. Choose the wax and scent for the removable candle."},
  {"bucket": "pieces", "id": "54_Roze", "path": ["detail", "lv"], "before": "Vītas rožu ziedlapas ieskauj izņemamu sveci. Izvēlies vasku un aromātu Valentīndienas dāvanai.", "after": "Sešas vītas krokas izplaukst ziedlapās. Izņemamajai svecei izvēlies vasku un aromātu."},
  {"bucket": "pieces", "id": "54_Roze", "path": ["detail", "ru"], "before": "Складки лепестков розы обрамляют сменную свечу. Выберите воск и аромат для подарка ко Дню влюблённых.", "after": "Шесть витых складок раскрываются лепестками. Выберите воск и аромат сменной свечи."},
  {"bucket": "pieces", "id": "54_Roze", "path": ["detail", "pl"], "before": "Płatki róży otulają wymienny wkład. Wybierz wosk i zapach na walentynki.", "after": "Sześć spiralnych fałd rozchyla się jak płatki. Wybierz wosk i zapach wymiennej świecy."},
  {"bucket": "pieces", "id": "54_Roze", "path": ["detail", "uk"], "before": "Пелюстки троянди огортають змінну свічку. Виберіть віск і аромат для подарунка на День закоханих.", "after": "Шість закручених складок розкриваються пелюстками. Виберіть віск і аромат змінної свічки."},
  {"bucket": "pieces", "id": "54_Roze", "path": ["size"], "before": [80.65, 80.25, 76.77], "after": [82.28, 83.4, 72.75]},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["name", "en"], "before": "Apskāviens · Embrace sculpture", "after": "Vēstule · Love note holder"},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["name", "lv"], "before": "Apskāviens · Skulptūra", "after": "Vēstule · Zīmīšu turētājs"},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["name", "ru"], "before": "Apskāviens · Скульптура «Объятие»", "after": "Vēstule · Подставка для записок"},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["name", "pl"], "before": "Apskāviens · Rzeźba Uścisk", "after": "Vēstule · Stojak na liścik"},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["name", "uk"], "before": "Apskāviens · Скульптура «Обійми»", "after": "Vēstule · Тримач для записок"},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["group"], "before": "gift", "after": "desk"},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["detail", "en"], "before": "Two profiles lean together. Follow the line of their arms to a tiny heart.", "after": "Slip a note or photograph into the envelope. Its raised heart seal has a hand-painted carmine finish."},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["detail", "lv"], "before": "Divi profili satuvinās. Roku līnija ved pie mazas sirds.", "after": "Ieliec aploksnē zīmīti vai foto. Reljefo sirds zīmogu ar roku krāso karmīnsarkanu."},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["detail", "ru"], "before": "Два профиля склонились друг к другу. Линии рук ведут к маленькому сердцу.", "after": "Вставьте записку или фотографию в конверт. Рельефная печать с сердцем вручную окрашена кармином."},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["detail", "pl"], "before": "Dwa profile zbliżają się do siebie. Linia ramion prowadzi do serduszka.", "after": "Wsuń liścik lub zdjęcie do koperty. Wypukła pieczęć z sercem jest ręcznie malowana karminem."},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["detail", "uk"], "before": "Два профілі схиляються один до одного. Лінії рук ведуть до сердечка.", "after": "Вставте записку або фото в конверт. Рельєфну печатку із серцем вручну пофарбовано карміном."},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["size"], "before": [74.19, 30.76, 59.03], "after": [76.0, 30.25, 42.1]},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["model"], "before": "/sets/55_Apskaviens.glb", "after": "/sets/55_Vestule.glb"},
  {"bucket": "pieces", "id": "55_Apskaviens", "path": ["image"], "before": "/sets/55_Apskaviens.webp", "after": "/sets/55_Vestule.webp"},
  {"bucket": "pieces", "id": "56_Sirsnina", "path": ["name", "en"], "before": "Sirsniņa · Ring dish", "after": "Sirsniņa · Keepsake box"},
  {"bucket": "pieces", "id": "56_Sirsnina", "path": ["name", "lv"], "before": "Sirsniņa · Gredzenu trauciņš", "after": "Sirsniņa · Rotu kastīte"},
  {"bucket": "pieces", "id": "56_Sirsnina", "path": ["name", "ru"], "before": "Sirsniņa · Блюдце для колец", "after": "Sirsniņa · Шкатулка"},
  {"bucket": "pieces", "id": "56_Sirsnina", "path": ["name", "pl"], "before": "Sirsniņa · Miseczka na pierścionki", "after": "Sirsniņa · Szkatułka"},
  {"bucket": "pieces", "id": "56_Sirsnina", "path": ["name", "uk"], "before": "Sirsniņa · Блюдце для каблучок", "after": "Sirsniņa · Скринька"},
  {"bucket": "pieces", "id": "56_Sirsnina", "path": ["detail", "en"], "before": "A soft heart with a rising edge for a favourite ring or earrings.", "after": "A heart-shaped box for small jewellery. Use it open or add the separate Zieds lid."},
  {"bucket": "pieces", "id": "56_Sirsnina", "path": ["detail", "lv"], "before": "Sirds ar viegli paceltu maliņu mīļākajam gredzenam vai auskariem.", "after": "Sirds formas kastīte mazām rotām. Lieto atvērtu vai pievieno atsevišķo Zieds vāciņu."},
  {"bucket": "pieces", "id": "56_Sirsnina", "path": ["detail", "ru"], "before": "Сердечко с плавно приподнятым краем для любимого кольца или серёг.", "after": "Шкатулка-сердце для небольших украшений. Используйте открытой или добавьте отдельную крышку Zieds."},
  {"bucket": "pieces", "id": "56_Sirsnina", "path": ["detail", "pl"], "before": "Serce z lekko uniesionym brzegiem na ulubiony pierścionek lub kolczyki.", "after": "Szkatułka w kształcie serca na drobną biżuterię. Można dobrać osobną pokrywkę Zieds."},
  {"bucket": "pieces", "id": "56_Sirsnina", "path": ["detail", "uk"], "before": "Сердечко з плавно піднятим краєм для улюбленої каблучки чи сережок.", "after": "Скринька-серце для невеликих прикрас. Використовуйте відкритою або додайте окрему кришку Zieds."},
  {"bucket": "pieces", "id": "56_Sirsnina", "path": ["size"], "before": [70.0, 69.95, 28.2], "after": [71.3, 69.41, 26.5]},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["name", "en"], "before": "Mūžība · Twin ring spires", "after": "Zieds · Rose lid"},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["name", "lv"], "before": "Mūžība · Divi gredzenu turētāji", "after": "Zieds · Vāciņš ar rozi"},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["name", "ru"], "before": "Mūžība · Парная подставка для колец", "after": "Zieds · Крышка с розой"},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["name", "pl"], "before": "Mūžība · Podwójny stojak na pierścionki", "after": "Zieds · Pokrywka z różą"},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["name", "uk"], "before": "Mūžība · Парна підставка для каблучок", "after": "Zieds · Кришка з трояндою"},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["group"], "before": "home", "after": "gift"},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["detail", "en"], "before": "Two tapering stems lean towards each other on an infinity-shaped base. One for each ring.", "after": "A fitted lid for the Sirsniņa box. The rose is cast in relief and hand-painted carmine. The box is a separate piece."},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["detail", "lv"], "before": "Divas smailes uz bezgalības zīmes pamatnes liecas viena pret otru. Katra savam gredzenam.", "after": "Vāciņš Sirsniņa kastītei ar reljefu, ar roku karmīnsarkanu krāsotu rozi. Kastīte ir atsevišķa detaļa."},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["detail", "ru"], "before": "Два наклонных конуса на основании в форме знака бесконечности. По одному для каждого кольца.", "after": "Крышка для шкатулки Sirsniņa с литой розой, вручную окрашенной кармином. Шкатулка идёт отдельно."},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["detail", "pl"], "before": "Dwa stożki na podstawie w kształcie znaku nieskończoności pochylają się ku sobie. Po jednym na każdy pierścionek.", "after": "Pokrywka do szkatułki Sirsniņa z odlaną różą ręcznie malowaną karminem. Szkatułka jest osobnym elementem."},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["detail", "uk"], "before": "Два конуси на основі у формі знака нескінченності нахилені один до одного. По одному для кожної каблучки.", "after": "Кришка для скриньки Sirsniņa з литою трояндою, вручну пофарбованою карміном. Скринька окремо."},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["size"], "before": [78.0, 43.15, 53.92], "after": [71.3, 69.41, 23.66]},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["model"], "before": "/sets/57_Muziba.glb", "after": "/sets/57_Zieds.glb"},
  {"bucket": "pieces", "id": "57_Muziba", "path": ["image"], "before": "/sets/57_Muziba.webp", "after": "/sets/57_Zieds.webp"},
  {"bucket": "presets", "id": "valentine", "path": ["lines"], "before": [{"piece": "53_TuUnEs", "finish": "natural-white"}, {"piece": "54_Roze", "finish": "pink", "wax": "soy", "scent": "none"}, {"piece": "55_Apskaviens", "finish": "natural-white"}, {"piece": "56_Sirsnina", "finish": "natural-white"}, {"piece": "57_Muziba", "finish": "pink"}], "after": [{"piece": "53_TuUnEs", "finish": "pink"}, {"piece": "54_Roze", "finish": "carmine", "wax": "soy", "scent": "none"}, {"piece": "55_Apskaviens", "finish": "natural-white"}, {"piece": "56_Sirsnina", "finish": "natural-white"}, {"piece": "57_Muziba", "finish": "natural-white"}]}
]
$changes$::jsonb;
  doc jsonb;
  original jsonb;
  item jsonb;
  pos integer;
  field_path text[];
  bucket text;
BEGIN
  SELECT value INTO STRICT doc FROM set_studio WHERE key='balticReliefStudio' FOR UPDATE;
  original := doc;
  FOR item IN SELECT value FROM jsonb_array_elements(edits) LOOP
    bucket := item->>'bucket';
    SELECT ord-1 INTO pos FROM jsonb_array_elements(doc->bucket) WITH ORDINALITY AS p(elem,ord)
      WHERE elem->>'id'=item->>'id';
    IF pos IS NULL THEN CONTINUE; END IF;
    field_path := ARRAY[bucket,pos::text] || ARRAY(SELECT jsonb_array_elements_text(item->'path'));
    IF (doc #> field_path) = (item->'before') THEN
      doc := jsonb_set(doc, field_path, item->'after', false);
    END IF;
  END LOOP;
  -- Feature the new collections only where the preset order is still the supplied one.
  IF (SELECT array_agg(elem->>'id' ORDER BY ord)
      FROM jsonb_array_elements(doc->'presets') WITH ORDINALITY AS p(elem,ord))
      = ARRAY['bloom','dusk','river','daugavpils','valentine','raksti','orbita'] THEN
    doc := jsonb_set(doc, '{presets}', (
      SELECT jsonb_agg(elem ORDER BY array_position(
        ARRAY['raksti','valentine','daugavpils','orbita','bloom','dusk','river'],elem->>'id'))
      FROM jsonb_array_elements(doc->'presets') AS p(elem)));
  END IF;
  IF doc IS DISTINCT FROM original THEN
    UPDATE set_studio SET value=doc || jsonb_build_object('revision',(doc->>'revision')::int+1),
      updated_at=now() WHERE key='balticReliefStudio';
  END IF;
END
$release$;
