# AI Slop Awards 1.2

## Instalacja na 1.1

Zatrzymaj serwer (Ctrl+C). Zrób kopię własnych zmian. Wypakuj zawartość archiwum do folderu z package.json i START.bat. Scal foldery app, scripts i lib oraz nadpisz pasujące pliki. Uruchom START.bat. Nie uruchamiaj db:seed na własnych danych. Patch nie wymaga nowych zależności ani migracji. Zachowaj swoje .env, public/uploads oraz .demo.json.

## Co sprawdzić

- W lokalnym demo zostaje 15 przykładów. Dziesięć z nich prowadzi do aplikacji pod /apka/. Pięć pozostałych to stare demonstracje. W produkcji pojawia się wyłącznie dziesiątka z podpisem AI Slop Studio oraz własne zgłoszenia. Wbudowane pozycje można ukryć w moderacji. Są dołączane przy odczycie bazy i zapisywane podczas pierwszej transakcji modyfikującej dane.
- Wejdź na stronę projektu i wybierz Udostępnij. Możesz pobrać PNG 1080 × 1920, skopiować link lub przekazać obraz do systemowego menu udostępniania, jeżeli przeglądarka wspiera udostępnianie plików. Publikacja w mediach społecznościowych jest ręczna.
- Po podaniu nazwy i linku formularz generuje grafikę z domeną. Jeżeli chcesz pokazać wygląd strony, zaznacz opcję zrzutu. Serwer przekazuje do thum.io publiczny adres bez parametrów i fragmentu. Nie wpisuj prywatnych adresów ani tokenów w ścieżce. Wynik może zależeć od dostępności usługi, limitów i tego, czy strona zezwala na podgląd. Sprawdź obraz przed wysłaniem. Odznacz opcję, aby wrócić do grafiki tekstowej. Własny plik ma pierwszeństwo. W produkcji zapisywanie obrazów wymaga R2, tak jak w 1.1.
- Licznik na stronie głównej i w rankingu wskazuje czas do pierwszego dnia kolejnego miesiąca o północy w Warszawie. Zmiana edycji odbywa się automatycznie. Historia głosów zostaje w bazie. Do rankingu trafiają projekty z głosami w wybranym okresie. Nagrody nadal zatwierdza administrator.
- Do indeksowania ustaw AUTH_URL na pełny adres HTTPS swojej domeny. Na Vercel ponownie wdróż produkcję. Demo, lokalny serwer i wdrożenia Preview mają blokadę indeksowania. Sprawdź /robots.txt oraz /sitemap.xml i zgłoś mapę witryny w Google Search Console. Kod nie zgłasza strony automatycznie.

## Miniaplikacje

| Ścieżka po /apka/ | Funkcja |
| --- | --- |
| pdf-kwadrat | Pobieranie niezmienionego PDF pod nową nazwą, bez przesyłania dokumentu |
| ziemniak-pro | Opieka nad bulwą z zapisem nawodnienia i morale |
| czy-pada | Dziennik obserwacji pogody z własnego okna |
| jutro | Lista zadań z ruchomym terminem |
| human-gpt | Rozmowa z samym sobą z eksportem do TXT |
| kalkulator-premium | Kalkulator z żartobliwą blokadą, bez opłat |
| czekaj | Licznik czasu i symulacja ładowania do 99% |
| kursor-fitness | Pomiar trasy kursora albo palca na planszy |
| wymowka | Losowanie i kopiowanie wymówek |
| startup-generator | Losowanie opisów firmy dla podanego produktu |

Dane miniaplikacji pozostają w tej przeglądarce. Nie wpisuj informacji poufnych na wspólnym komputerze. Generatory działają na lokalnych szablonach. Nie wymagają płatnych kluczy AI.

Testy w terminalu — npm test, npm run lint, npm run typecheck i npm run build. Opcjonalnie przy świeżym demo ustaw CHROME na ścieżkę przeglądarki Chromium i uruchom node scripts/check12.mjs. Test wykorzystuje lokalne identyfikatory przykładowych projektów.
