# AI Slop Awards 1.3

## Instalacja na 1.2

Zatrzymaj serwer (Ctrl+C) i zrób kopię. Skopiuj zawartość tego folderu do katalogu z package.json i START.bat, scalając foldery i nadpisując pliki. Nie trzeba nowych bibliotek. Zachowaj .env, .demo.json i public/uploads.

Na produkcji z PostgreSQL uruchom `npm run db:migrate` PRZED wdrożeniem (nowe tabele `notes`, `stats`, `meta`). Bez tego strona nie odczyta bazy.

## Co nowego

- Antyoszustwo: limit 15 głosów na minutę i 100 na godzinę, 5 projektów w kolejce, 10 otwartych zgłoszeń, blokada powtórzonego adresu. Panel pokazuje podejrzane konta i projekty. Nic nie jest usuwane automatycznie. Wykrywanie wspólnego adresu wymaga AUTH_SECRET i nagłówka z IP.
- Powiadomienia w serwisie (dzwonek): akceptacja, odrzucenie, ukrycie, wyróżnienie, nagroda. Bez e-maili.
- Statystyki autora: wyświetlenia, kliknięcia, głosy, wykres z 14 dni. Liczone od zera od wdrożenia, da się je sztucznie zawyżyć.
- Panel: kafle na pulpicie, filtry i wyszukiwarka w moderacji, akcje zbiorcze.
- Wydajność: cache odczytu z numerem wersji w bazie, mniej danych wysyłanych do przeglądarki, nagłówki cache dla grafik. Przy zmianach nadal wczytywane są całe tabele.
- Edycja opublikowanego projektu: stara wersja zostaje widoczna, zmiany czekają w panelu (Moderacja → Zmiany). Poprawki w projekcie z wyzwania działają też po zamknięciu zgłoszeń.
- Nowe karty projektów. Regulamin i polityka prywatności w app/legal.tsx.
