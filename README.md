<img src="assets/icon.svg" width="64" height="64" alt="">

# Mieszkanie 108 · spacer 3D i Meta Quest 3

Obie wersje czytają [ten sam model GLB](docs/model/mieszkanie.glb), [mapę przejść](docs/model/navigation.json), [rozkład światła](docs/model/light.bin), [oświetlenie salonu](docs/model/salon-light.png) i [panoramę](docs/model/garden.hdr). Gotowy katalog [docs](docs/) można skopiować w całości na hosting statyczny HTTPS, również do podkatalogu. Strona główna uruchamia spacer 3D, a ścieżka `/vr/` prowadzi do WebXR. Przeglądarka z identyfikatorem `OculusBrowser` przechodzi automatycznie do VR.

## Szybki start na Queście przez Wi-Fi

Połącz komputer i gogle z tą samą zaufaną siecią Wi-Fi. Na komputerze z Node.js i OpenSSL uruchom w katalogu projektu

```sh
npm --prefix spacer run wifi
```

W przeglądarce Questa wpisz adres HTTPS z wiersza **Meta Quest 3** razem z portem i końcówką `/vr/`. Wybierz **Wejdź do VR**. Zaznaczenie **Wyższa ostrość w VR** przed wejściem podnosi rozdzielczość z 80% do 100% rozmiaru zalecanego przez WebXR i zmniejsza rozmycie peryferyjne. Przy spadku płynności wyjdź z sesji i odznacz tę opcję. Tryb deweloperski i kabel są zbędne. Na komputerze możesz równolegle otworzyć **https://localhost:8443/**.

Serwer tworzy własny certyfikat w `tmp/https`. Jeśli przeglądarka wyświetli ostrzeżenie, sprawdź, czy adres zgadza się z podanym przez serwer. Dla tego adresu wybierz opcje zaawansowane i przejdź do strony. [Instrukcja Meta dla sieci lokalnej](https://developers.meta.com/vr/documentation/web/webxr-first-steps/).

Urządzenia w tej sieci mogą pobrać model bez logowania. Po zakończeniu testów zatrzymaj serwer przez Ctrl+C. Po zmianie adresu IP komputera uruchom go ponownie. W razie potrzeby ustaw zmienne `WIFI_IP` i `PORT`. Po zmianach w kodzie wykonaj `npm --prefix spacer run build` i odśwież stronę w goglach.

## Opcjonalne połączenie przez USB

Na komputerze z Node.js uruchom w katalogu projektu poniższą komendę. Podłącz jedne gogle z włączonym trybem deweloperskim i zaakceptuj debugowanie USB w goglach. Potrzebne jest ADB z Android SDK w PATH, w standardowym katalogu Android Studio na macOS lub pod ścieżką ustawioną w zmiennej `ADB`.

```sh
npm --prefix spacer run quest
```

Skrypt serwuje tylko pliki spaceru pod adresem lokalnym, tworzy tunel USB i próbuje otworzyć przeglądarkę Questa. Jeśli nie otworzy się automatycznie, wpisz w niej **http://127.0.0.1:8080/vr/**. Kliknij **Wejdź do VR** i zezwól na uruchomienie sesji. Zostaw proces uruchomiony na czas testu. Ctrl+C kończy serwer i usuwa przekierowanie. Zmienna `PORT` pozwala wybrać inny port.

Przy połączeniu bezprzewodowym otwórz na goglach adres HTTPS swojego hostingu. Zwykłe HTTP pod adresem IP komputera w sieci Wi-Fi nie zapewnia [bezpiecznego kontekstu wymaganego przez WebXR](https://developer.mozilla.org/en-US/docs/Web/API/XRSystem/requestSession).

## Sterowanie

| Czynność | Quest 3 · kontrolery Touch | Komputer |
| --- | --- | --- |
| Chodzenie | Lewy drążek względem kierunku spojrzenia | WASD lub strzałki |
| Rozglądanie | Głowa i prawy drążek w bok co 30° | Mysz |
| Otwieranie i zamykanie drzwi | Wskaż skrzydło lub klamkę i naciśnij spust | E lub klik |
| Szafki, witryny i szuflady | Wskaż front i naciśnij spust | E lub klik |
| Przenoszenie | Wskaż mebel, przytrzymaj boczny chwyt i poruszaj kontrolerem | G i ruch myszy |
| Obrót mebla | W trakcie chwytu wychyl prawy drążek w bok co 15° | R |
| Odległość mebla | W trakcie chwytu prawy drążek do przodu lub do tyłu | Kółko myszy |
| Odłożenie | Puść chwyt | G |
| Włączanie i gaszenie lamp | A na prawym kontrolerze | L |
| Materiały i kolory | B na prawym kontrolerze, wybór spustem | K lub przycisk w menu |
| Punkty elektryczne | X na lewym kontrolerze | X lub przycisk w menu |

W VR turkusowy promień wskazuje szafkę lub szufladę, a złoty wskazuje drzwi lub ruchomy mebel. Aby zamknąć drzwiczki, możesz też wskazać otwarte wnętrze szafki. Zielony obrys pokazuje dozwolone miejsce, czerwony oznacza kolizję. Przy kolizji mebel pozostaje w ostatnim dozwolonym położeniu. Meble przesuwają się po podłodze. Możesz przestawiać cztery krzesła osobno, fotel biurowy, stół z wazonem, stolik kawowy i roślinę. Działa też pięć drzwi z klamkami, w tym drzwi do schowka gospodarczego. Na komputerze Esc otwiera menu.

Model ma 69 ruchomych elementów zabudowy. W salonie i kuchni są 34, w tym front i podstawka schowka na Thermomix, szafka nad wnęką oraz lodówka z zamrażarką w zabudowie. Kolejnych 35 znajduje się w przedpokoju, pokojach dziecięcych, sypialni, gabinecie i łazience. Wśród nich jest dwanaście szuflad i przeszklony front podnoszony nad biurkiem w pokoju dziecięcym. W holu i sypialni otwórz skrzydło szafy i wskaż wewnętrzną szufladę. Drugie skrzydło otworzy się automatycznie. Przy zamykaniu szafy szuflada wsunie się pierwsza. Ruch można odwrócić w trakcie otwierania.

Układ zapisuje się po odłożeniu mebla albo po użyciu drzwi, szafki lub szuflady w pamięci lokalnej przeglądarki. Obie wersje odczytują ten sam zapis w jednym profilu pod tym samym adresem, protokołem i portem. Komputer i gogle mają oddzielne zapisy. **Resetuj układ** przywraca ustawienie projektanta.

## Schowek na Thermomix

[Otwórz pokaz w przeglądarce](https://ptu14.github.io/mieszkanie-michaly/?pokaz=thermomix) albo [zacznij spacer przy szafce w VR](https://ptu14.github.io/mieszkanie-michaly/vr/?pokaz=thermomix). Na komputerze i telefonie pokaz jest też dostępny w menu pod nazwą **Schowek na Thermomix**. Przyciski **Wysuń** i **Schowaj** sterują tym samym meblem co w spacerze.

Szafka jest na końcu blatu przy płycie grzewczej. Wskaż drewniany front i naciśnij **E**, kliknij lub użyj spustu w goglach. Front otworzy się na zawiasach o 90° wzdłuż ściany nad blatem, po czym podstawka z urządzeniem wyjedzie na blat. Nad wnęką znajduje się osobna szafka z półkami, a obok w słupku 60 cm — lodówka z zamrażarką w zabudowie. Wskaż Thermomix, podstawkę, otwarte skrzydło lub wnękę i powtórz czynność, aby schować urządzenie. Możesz odwrócić ruch w dowolnej chwili.

W wizualizacji przyjęto otwarcie skrzydła o 90° na ścianę oraz wysuw podstawki o 58 cm. Środkowa część prowadnicy przesuwa się o 29 cm. To poglądowy wariant mechanizmu dopasowany do wnęki w modelu.

## Wypróbuj kolory

Wybierz **Materiały i kolory** w menu. W czasie spaceru na komputerze naciśnij **K**. Panel pokaże zbliżenie wybranego obiektu. **Gotowe** przywróci poprzedni widok. W goglach naciśnij **B** na prawym kontrolerze, wskaż próbkę i naciśnij spust. Strzałkami zmienisz mebel lub pokój. Ponowne naciśnięcie **B** zamyka paletę.

- **Kanapa** ma siedem wariantów tkaniny Now or Never z [karty Miamo Mayo Mini](https://miamo.pl/products/mayo-mini-naroznik-prawy). Odcienie oszacowano ze zdjęć. Wybór 03 odpowiada jasnej kanapie z rysunku wymiarowego.
- **Okleiny** pozwalają osobno zmieniać zabudowę RTV, witrynę, stolik, dół i górę kuchni, szafy w pokojach oraz szafki przy umywalce. Wybierz **Korytarz · cała szafa**, aby zmienić wszystkie sześć skrzydeł, albo jeden z trzech segmentów, aby zmienić tylko parę drzwi. Drewniane próbki wykorzystują tekstury z modelu.
- **Ściany** obejmują malowane powierzchnie salonu z kuchnią, holu, dwóch pokoi i sypialni z gabinetem. Podłogi, sufity, tapeta i stolarka drzwiowa zachowują swoje wykończenie.

W panelu przeglądarki można też wybrać dowolny kolor lub wpisać sześciocyfrowy kod HEX. Kolory zapisują się automatycznie w tym samym profilu i pod tym samym adresem. Okrągła strzałka przywraca wybrany materiał. **Resetuj kolory** przywraca wszystkie wykończenia, zachowując położenie mebli i stan szafek.

## Wymiary salonu

[Prawy narożnik](spacer/model/mayo.py) ma 250 × 157 × 90 cm. [Philips 8001](spacer/model/philips.py) w wersji 65″ ma w spacerze wymiary z dostarczonego rysunku bez nóżek, 144,6 × 83,8 × 9,1 cm. Przyjęto rozstaw VESA 400 × 300 mm z [karty Philips 65PUS8001/12](https://www.documents.philips.com/assets/20260507/05808b25c1834899a56fb443008d4365.pdf#page=5) i przykładowy uchwyt o głębokości 35 mm. Obudowa zajmuje z uchwytem 12,6 cm głębokości. W zabudowie pozostaje po 17,7 cm po bokach oraz 17,45 cm poniżej i powyżej obudowy. Wymiary wizualizacji nie są szablonem montażowym.

## Ogrzewanie i klimatyzacja

[Grzejniki i klimatyzator](spacer/model/heating.py) odwzorowują rysunek *A1_108 CO i klimatyzacja*. Pozycje pochodzą z wektorów PDF. Rzut dopasowano do modelu na podstawie czterech otworów okiennych o szerokości 1,90 m.

| Pomieszczenie | Urządzenie | Położenie |
| --- | --- | --- |
| Salon 4.108.3 | NO 22/900, 900 mm | ściana okienna, między oknem bocznym a oknem salonu |
| Salon 4.108.3 | NO 22/900, 800 mm | pełna ściana między drzwiami balkonowymi a oknem bocznym |
| Salon 4.108.3 | Panasonic CS-Z35ZKEW, 870 × 295 × 229 mm | ściana przy przejściu do holu, Y 5,71–6,58 m, górna krawędź 2,51 m |
| Pokój 4.108.4 | NO 22/600, 600 mm | ściana okienna, za wezgłowiem łóżka |
| Pokój 4.108.5 | NO 22/600, 600 mm | ściana okienna, obok okna |
| Sypialnia 4.108.6 | NO 22/600, 1100 mm | ściana okienna, za lustrem |
| Łazienka 4.108.8 | drabinka A-600, 1220 mm | ściana przy drzwiach |

Grzejniki płytowe typu 22 mają 100 mm głębokości i wiszą 45 mm od ściany, 12 cm nad podłogą. Front ma profilowane przetłoczenia. Grzejniki mają kratkę górną, osłony boczne, zawór termostatyczny, zawór powrotny i podejścia z podłogi po stronie zaworu z rysunku. Drabinka ma dwa kolektory Ø 32 mm, dziewiętnaście rur Ø 22 mm w czterech grupach, wsporniki ścienne i zawory kątowe. Zastąpiła płaski wieszak z projektu wnętrz, a ręcznik wisi na górnej rurze trzeciej grupy.

Klimatyzator wisi na froncie górnej części witryny RTV, dokładnie w miejscu z projektu CO. Nad jednostką zostaje 5 cm do sufitu. Jednostka zasłania górę lewego łuku witryny i przenika się z jego skrzydłami w trakcie otwierania. W rzeczywistości trzeba przesunąć jednostkę albo zmienić zabudowę. W sypialni grzejnik przesunięto o 6,5 cm w prawo, żeby nie wchodził w bok szafy. Stojące lustro odsunięto o 16 cm od ściany, a łóżko w pokoju 4.108.4 o 16 cm. W pomieszczeniu 4.108.2 z pralką i suszarką pominięto drabinkę A-500 z projektu CO. Rury rozprowadzenia w posadzce i instalacja chłodnicza pozostają niewidoczne.

## Punkty elektryczne

Warstwę włącza i wyłącza przycisk **Punkty elektryczne z rzutu** w menu, a w czasie spaceru klawisz **X**, przycisk **X · Elektryka** albo **X** na lewym kontrolerze. [Dane](spacer/model/electrical.js) pochodzą z rysunku *A1_108 Elektryka* i opisują stan po odbiorze mieszkania od dewelopera. Warstwa zawiera 58 punktów:

- 25 gniazd,
- 11 łączników, 10 punktów świetlnych i 2 kinkiety,
- 4 gniazda IT i RTV/SAT oraz domofon,
- tablicę mieszkaniową TM2, skrzynkę teletechniczną TT i zasilanie klimatyzatora,
- 2 puszki połączeń wyrównawczych.

Kolor punktu oznacza obwód z rzutu. Etykieta podaje obwód i literę łącznika, np. **1E ys** dla łącznika i lampy salonu. Na komputerze po wycelowaniu w punkt pojawia się jego opis z wysokością i uwagą o zabudowie. Punkty za meblami i zabudową widać przez nie. Punkty z dalszych pomieszczeń i z drugiej strony ściany są bledsze.

Położenia pochodzą z wektorów PDF. Rzut dopasowano do modelu tak samo jak rzut CO. Punkt ścienny leży tam, gdzie symbol dotyka ściany. Jeśli ściana modelu jest bliżej niż 20 cm, punkt przylega do niej. Rzut nie podaje wysokości. Przyjęto typowe wartości:

| Punkt | Wysokość |
| --- | --- |
| Gniazda, IT i RTV/SAT, piekarnik, zmywarka, lodówka, puszki wyrównawcze | 30 cm |
| Przyłącze płyty grzewczej | 60 cm |
| Gniazdo pralki | 100 cm |
| Gniazda nad blatem i w łazienkach, łączniki | 110 cm |
| Domofon | 150 cm |
| Tablica TM2 · skrzynka TT | 165 cm · 50 cm |
| Okap i kinkiety | 200 cm |
| Klimatyzator | 220 cm |

Część punktów jest za elementami z projektu wnętrz:

- **Zabudowa RTV:** gniazdo poczwórne, IT i RTV/SAT.
- **Witryna:** zasilanie klimatyzatora.
- **Szafki kuchenne:** gniazda okapu, płyty, piekarnika i zmywarki.
- **Słupek kuchenny:** gniazdo lodówki.
- **Komoda w holu:** TM2 i TT.

Trzy łączniki przy przejściu z holu do salonu są na ścianie z rzutu. W modelu tej ściany nie ma i w tym miejscu stoi roślina. Łącznik światła w pokoju 4.108.7 jest na ściance, której nie ma w projekcie wnętrz.

Rzut nie pokazuje przewodów, więc [linie w spacerze](spacer/shared/electrical.js) są tylko oszacowaniem. Oświetlenie i klimatyzator biegną od TM2 pod stropem, a pozostałe obwody w posadzce. Odcinki łączą najbliższe kolejne punkty obwodu, a łączniki prowadzą do lamp z tą samą literą. Pionowy pas nad łącznikiem i pod gniazdem pokazuje, gdzie prawdopodobnie biegnie przewód w ścianie. W tych miejscach nie wierć. Przed wierceniem albo przeniesieniem punktu sprawdź przebieg wykrywaczem lub w dokumentacji powykonawczej.

## Światło i materiały

Kopiuj cały katalog `docs/model`. Plik `light.bin` zawiera skompresowaną siatkę próbek odległych od siebie o 5 cm. Zawiera światło dzienne, światło lamp, zacienienie wnęk i bezpośrednie słońce. Serwer powinien przekazać zawartość pliku w postaci binarnej. Dekompresję gzip wykonuje aplikacja.

[Skrypt Cycles](spacer/model/salon-bake.py) oblicza oddzielnie światło dzienne i światło lamp, z maksymalnie czterema odbiciami rozproszonymi. Oba wyniki zapisuje w `salon-light.png`. [Shader](spacer/shared/salon-light.js) nakłada je na podłogę, dywan, sufit i ściany przy oknach salonu. Do obliczeń służy uproszczona scena ze stałą zabudową i kanapą. Zmiany obrysu tych brył, opraw lub okien trzeba odzwierciedlić w skrypcie i ponownie uruchomić eksport.

Po przestawieniu mebel pobiera oświetlenie w nowym miejscu. Miękkie cienie pod meblami przesuwają się razem z nimi. Na komputerze dodatkowo działają dynamiczne cienie kierunkowe i lustra. Odbicie w ekranie telewizora i lustra w VR powstają podczas ładowania sceny. Zmieniają się wraz z kierunkiem patrzenia. Późniejsze zmiany kolorów, ustawienia mebli, drzwi i lamp pojawią się w tych odbiciach dopiero po odświeżeniu strony.

Widok za oknami jest poglądowy. Panorama [Residential Garden, Greg Zaal, Poly Haven](https://polyhaven.com/a/residential_garden) ma licencję CC0. Własną panoramę sferyczną HDR w proporcjach 2:1 można zapisać jako `docs/model/garden.hdr`. Po zmianie przebuduj też wersję offline.

[Wykończenie](spacer/model/finishes.py) koryguje przypisania materiałów ze SketchUpa i dodaje m.in. listwy, oświetlenie, baterię kuchenną oraz tekstylia. Dodatkowe detale i barwy światła stanowią wizualną interpretację projektu. [Meble salonu](spacer/model/lounge.py) mają profilowane krawędzie, szwy i zaokrąglone klosze. [Zabudowa salonu i kuchni](spacer/model/joinery.py) ma osobne drzwi i szuflady z własnymi punktami obrotu i kierunkami wysuwu. [Pozostałe szafy i szafki](spacer/model/storage.py) wykorzystują oryginalne fronty i uchwyty tam, gdzie stanowią osobne obiekty. Układ niewidocznych w projekcie półek i okuć jest orientacyjny. Przestawione meble nie blokują otwierania frontów. Fotel w gabinecie jest odsunięty o 21 cm, żeby w ustawieniu początkowym zmieściła się wysunięta szuflada. Poza Thermomixem sprzęt AGD pozostaje nieruchomy. Oryginalny plik Blendera pozostaje bez zmian.

## Uruchomienie i rozwój

Gotowy spacer 3D można otworzyć na komputerze pod **http://127.0.0.1:8080/** po uruchomieniu `npm --prefix spacer start`. Do otwarcia bez serwera służy pojedynczy plik `output/Spacer projektanta 3D.html`, tworzony przy budowaniu projektu.

```sh
cd spacer
npm ci
npm run build
npm test
npm run test:browser
```

Test przeglądarkowy domyślnie używa Chrome na macOS. Na innym systemie ustaw `CHROME` na ścieżkę do przeglądarki. Symulacja sprawdza stereo, wejście i powrót z sesji. Płynność i wygodę sterowania trzeba ocenić na fizycznych goglach.

| Katalog | Zawartość |
| --- | --- |
| [spacer/model](spacer/model/) | Eksport z Blendera, punkty obrotu, metadane interakcji i odcinki ścian do optymalizacji VR |
| [spacer/shared](spacer/shared/) | Ładowanie GLB, wybieranie obiektów, ruch, kolizje, otwieranie drzwi i szafek oraz zapis układu |
| [spacer/desktop](spacer/desktop/) | Klawiatura i mysz, cienie, odbicia i oświetlenie |
| [spacer/vr](spacer/vr/) | Sesja WebXR, ruch względem głowy, oba kontrolery i uproszczone renderowanie |
| [docs/model](docs/model/) | Wspólny model GLB, nawigacja, oświetlenie i panorama HDR |

### Zmiana modelu lub dodanie mebla

Do zmian sterowania wystarczą gotowe pliki w `docs/model`. Do ponownego eksportu potrzebny jest lokalny plik `output/Spacer po mieszkaniu.blend` ze sceną `Spacer po mieszkaniu`, Blender i natywny gltfpack z obsługą WebP. Eksport sprawdzono w Blenderze 4.3.2 z gltfpack 1.3. W razie potrzeby ustaw ścieżki programów w zmiennych `BLENDER` i `GLTFPACK`.

1. W [export.py](spacer/model/export.py) dodaj wywołanie `group` ze stabilną nazwą, środkiem XY w metrach, listą części, `kind="furniture"`, etykietą `label` i wymiarami podstawy `footprint=[szerokość, głębokość]`. Punkt obrotu leży na podłodze. Drzwi używają `kind="door"` i kąta `angle` w stopniach. Dla szafek funkcja `cabinet` przyjmuje listę obiektów Blendera i kąt `angle` albo wektor wysuwu `slide=(dx, dy)` w metrach. Dla poziomego zawiasu wzdłuż osi Y Blendera ustaw wysokość w metrach przez `lift` oraz `axis="z"` w układzie eksportu. Nie zmieniaj nazw istniejących węzłów, jeśli mają działać wcześniejsze zapisy.
2. Przy zmianie ścian lub drzwi zaktualizuj odcinki ścian i granice pokoi w [partitions.js](spacer/model/partitions.js). Po przesunięciu okien lub opraw zmień pozycje źródeł w [bake.js](spacer/model/bake.js). Położenie luster określa [designer-mirrors.json](spacer/model/designer-mirrors.json).
3. Z katalogu `spacer` wykonaj `npm run model && npm run build`. Eksporter przelicza mapę przejść i oświetlenie. Nawigacja uwzględnia zamknięte szafki, a po otwarciu także ich ruchome części. Siatka światła pomija ruchome obiekty. [Skrypt pakowania](spacer/model/textures.js) zachowuje większe tekstury wykończeń i mniejsze tekstury drobnych przedmiotów. Lista materiałów korzystających z większej rozdzielczości znajduje się w tym skrypcie.
4. Sprawdź testy i dostosuj oczekiwaną liczbę elementów w [apartment.test.js](spacer/test/apartment.test.js) i [cabinets.test.js](spacer/test/cabinets.test.js). Na goglach sprawdź oba chwyty, ruch przez każde drzwi, obrót po fizycznym kroku w bok, odłożenie przy ścianie i powrót z menu systemowego.

Starszy spacer z `game.js` i panoramy 360° mają odrębne skrypty. Polecenie `npm run build` buduje obie wersje spaceru projektanta.
