# AI Slop Awards

Polski konkurs absurdalnych aplikacji tworzonych z AI. W archiwum są źródła, lokalne fonty instalowane przez npm, grafiki oraz 15 krótkich demonstracji.

## Pierwsze uruchomienie na Windows

1. Zainstaluj Node.js 24 LTS razem z npm. Rozpakuj cały ZIP, np. do C:\Slop.
2. Uruchom START.bat. Pierwsze pobranie zależności wymaga internetu. Zostaw okno terminala otwarte.
3. Wejdź na http://127.0.0.1:3000, jeżeli przeglądarka nie otworzyła się sama. Zatrzymasz serwer przez Ctrl+C.

Alternatywnie w terminalu wykonaj kolejno `npm ci` oraz `npm run dev`.

Bez DATABASE_URL tryb developerski poza Vercel uruchamia lokalne demo. Konto Demo ma dostęp do /admin. Nie wystawiaj serwera developerskiego do internetu. Zmiany trafiają do .demo.json, a lokalne grafiki do public/uploads. Polecenie `npm run db:seed` zastępuje stan tego demo danymi startowymi. Nie modyfikuje PostgreSQL. Produkcja wymaga połączenia z bazą.

## Test konkursu

1. Na stronie głównej oddaj głos i sprawdź ranking. Drugie kliknięcie cofa głos. Przez przycisk ze strzałką otworzysz krótką interaktywną demonstrację.
2. W Dodaj projekt wpisz publiczny link do własnego projektu, oznacz wykorzystane AI i potwierdź prawa. Zapisz kadr albo pozostaw automatyczną okładkę. Po przesłaniu projekt trafia do kolejki.
3. W menu Demo otwórz Panel administratora, następnie Moderacja. Zaakceptuj projekt. Możesz go też wyróżnić. Na własny projekt nie zagłosujesz.
4. W zakładce Nagrody wybierz miesiąc i projekt. Podaj uzasadnienie. Publikacja utrwala dane laureata. Do testów używaj demo. Nagroda w wyzwaniu zamyka jego wyniki. Terminy są podawane w czasie warszawskim.

## Własne środowisko

Skopiuj .env.example jako .env w katalogu głównym. Nie publikuj pliku .env.

- Neon — utwórz projekt i pustą bazę PostgreSQL. W DATABASE_URL wstaw connection string ze wsparciem SSL. Uruchom `npm run db:migrate` z katalogu projektu. Polecenie czyta .env i stosuje schema.sql. Użyj osobnej bazy do testów. `npm run db:generate` odtwarza początkowy SQL ze scripts/generate.mjs. Zmiany istniejącego schematu wymagają osobnych migracji.
- Auth.js — wygeneruj AUTH_SECRET poleceniem `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`. AUTH_URL to pełny adres strony bez końcowego ukośnika. Lokalnie używaj konsekwentnie 127.0.0.1.
- Google Cloud — skonfiguruj ekran zgody, utwórz klienta OAuth typu aplikacja internetowa. Dodaj URI przekierowania złożony z AUTH_URL oraz /api/auth/callback/google. Wpisz AUTH_GOOGLE_ID i AUTH_GOOGLE_SECRET. Jeśli aplikacja jest w trybie testowym, dodaj konta testowe.
- GitHub Developer Settings — utwórz OAuth App z Homepage URL równym AUTH_URL i Authorization callback URL kończącym się /api/auth/callback/github. Ustaw AUTH_GITHUB_ID i AUTH_GITHUB_SECRET. Dla wdrożenia przygotuj osobną aplikację OAuth.
- ADMIN_EMAIL ustaw przed pierwszym logowaniem na zweryfikowany adres konta Google właściciela. Pierwsze logowanie tym kontem nada rolę admin. Tylko ten użytkownik Google może zarządzać rolami. GitHub i Google to osobne konta. Zmiana zmiennej nie odbiera wcześniej przyznanych ról. CONTACT_EMAIL służy do publicznego kontaktu.
- Cloudflare R2 — utwórz bucket dla publicznych grafik, skonfiguruj domenę do ich odczytu i token z dostępem do zapisu wyłącznie w tym bucket. R2_ENDPOINT to endpoint S3 konta, zwykle https://IDENTYFIKATOR.r2.cloudflarestorage.com. Ustaw R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY i R2_PUBLIC_URL (publiczny adres HTTPS bez ukośnika na końcu). Pliki trafią tam po zapisaniu kadru lub wygenerowaniu okładki.
- Zrestartuj serwer po zmianach konfiguracji. W produkcji uruchom `npm run build` i `npm start`.

## GitHub i Vercel

Dodaj pliki do własnego prywatnego repozytorium z dołączonym .gitignore. Zaimportuj repozytorium w Vercel jako Next.js, ustaw Node 24, uzupełnij wszystkie zmienne produkcyjne i uruchom migrację z zaufanego komputera przed publikacją. Ustaw adres produkcyjny w AUTH_URL i panelach OAuth. Po zmianie zmiennych wykonaj ponowne wdrożenie. Sprawdź logowanie obu dostawców, przesyłanie plików, uprawnienia i publikowanie wyników na osobnej instancji testowej.

## Kontrola jakości

- `npm test` — testy dat, uprawnień do głosowania i edycji.
- `npm run lint`, `npm run typecheck`, `npm run build`.
- Opcjonalne skrypty przeglądarkowe uruchamia się przy działającym lokalnym demo. Ustaw CHROME na ścieżkę do Chromium. `node scripts/check.mjs` sprawdza widoki. `node scripts/flow.mjs` zmienia dane i wymaga świeżego demo. Nie używaj go na bazie produkcyjnej.

## Zakres wersji 1.0

- Wersja na mały konkurs. Drizzle używa tabel z rekordami JSONB, indeksów i blokady transakcyjnej. Auth.js używa sesji JWT. Konfiguracja nie wymaga tabel sesji. Dane narzędzi, grafik i kategorii są częścią projektu. Przy dużym ruchu trzeba zastąpić pobieranie zbiorów stronicowanymi zapytaniami i agregacją głosów w SQL.
- Wyróżnienia przyznaje administrator. Historia pozostaje po usunięciu projektu. Kontrola szybkich serii głosów to wskazówka do ręcznej moderacji. Linki sprawdzaj przed zaakceptowaniem. Brak automatycznego skanera treści. Grafiki R2 wymagają okresowego czyszczenia osieroconych plików.
- Przed otwarciem konkursu uzupełnij roboczy regulamin i opis prywatności w app/site.tsx o dane organizatora, zasady retencji i konkretne warunki konkursu. Zrób kopię bazy przed wprowadzaniem zmian.
