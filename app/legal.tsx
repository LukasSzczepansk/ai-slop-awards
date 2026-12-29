import Link from "next/link";

export const operator = {
  name: "Łukasz Szczepański",
  address: "ul. Hetmańska 16, Rzeszów, Polska",
  email: "slangtest.contact@gmail.com",
};
const since = "29 grudnia 2026";

// Każdy punkt: tytuł, akapity, a tablica w środku to lista.
type Section = [string, ...(string | string[])[]];

const terms: Section[] = [
  [
    "Operator i zakres usługi",
    `AI Slop Awards to serwis internetowy z konkursem na absurdalne aplikacje tworzone z AI. Prowadzi go ${operator.name}, ${operator.address}. Kontakt: ${operator.email}.`,
    "Serwis jest bezpłatny. Nie ma płatnych subskrypcji ani pośrednictwa w płatnościach.",
    "Tworząc konto, zawierasz z operatorem umowę o świadczenie usług drogą elektroniczną. Stosuje się prawo polskie oraz bezpośrednio obowiązujące prawo Unii Europejskiej.",
  ],
  [
    "Konto i wymagania techniczne",
    "Przeglądać projekty, rankingi i galerię można bez konta. Dodawanie projektów, głosowanie i zgłaszanie naruszeń wymagają zalogowania przez Google lub GitHub. To samo konto e-mail u dwóch dostawców oznacza dwa osobne konta w serwisie.",
    "Potrzebujesz aktualnej przeglądarki z włączonym JavaScriptem i ciasteczkami oraz dostępu do internetu.",
    "Nie wolno podszywać się pod inne osoby, zakładać wielu kont w celu zdobycia głosów ani obchodzić blokad.",
  ],
  [
    "Zgłaszanie projektów",
    "Możesz zgłaszać projekty stworzone z użyciem AI, do których masz prawa. Każde zgłoszenie i jego edycja trafiają do moderacji. Moderator może zaakceptować, odrzucić lub ukryć projekt.",
    "Jeden adres można zgłosić raz. W kolejce moderacji możesz mieć najwyżej 5 projektów jednocześnie. Wyzwania mają dodatkowe zasady, terminy i limity podane na ich stronach.",
  ],
  [
    "Głosowanie, ranking i nagrody",
    "Na jeden projekt możesz oddać jeden głos w miesiącu. Głos można cofnąć. Na własny projekt nie zagłosujesz. Wyzwania mają osobne głosowanie. Przy remisie w rankingu pierwszeństwo ma wcześniejsze zgłoszenie.",
    "Nagrody i wyróżnienia przyznaje administrator i publikuje je z uzasadnieniem. Sam wynik rankingu nie daje prawa do nagrody. Nagrody są tytułami w serwisie i nie mają wartości pieniężnej.",
  ],
  [
    "Czego nie wolno",
    [
      "publikować treści nielegalnych, oszukańczych, obraźliwych, grożących lub celowo wprowadzających w błąd;",
      "spamować, nękać ani oszukiwać innych;",
      "linkować do złośliwego oprogramowania, stron wyłudzających dane lub innych niebezpiecznych miejsc;",
      "naruszać praw autorskich, prywatności ani dóbr osobistych;",
      "sztucznie zdobywać głosów, wyświetleń ani kliknięć, także automatami;",
      "obchodzić zabezpieczeń, limitów i moderacji.",
    ],
  ],
  [
    "Twoje treści",
    "Zachowujesz prawa do projektu, opisów i grafik. Udzielasz operatorowi niewyłącznego, nieodpłatnego zezwolenia na ich przechowywanie, kopiowanie i wyświetlanie w zakresie potrzebnym do prowadzenia, zabezpieczenia i promowania konkursu, w tym w rankingu, grafikach do udostępniania i archiwum nagród.",
  ],
  [
    "Linki zewnętrzne i przykłady",
    "Linki prowadzą do serwisów autorów, które działają na własnych zasadach. Sprawdzenie przez moderatora nie jest gwarancją bezpieczeństwa. Nie podawaj tam haseł ani danych, których nie chcesz ujawniać.",
    "Projekty podpisane „AI Slop Studio” to przykładowe miniaplikacje operatora. Są żartem i nie stanowią oferty.",
  ],
  [
    "Moderacja i zgłoszenia",
    "Operator może usuwać lub ukrywać treści, unieważniać głosy i blokować konta, gdy wymaga tego prawo, Regulamin lub bezpieczeństwo. Naruszenie zgłosisz przyciskiem na stronie projektu albo e-mailem. Od decyzji moderacyjnej możesz się odwołać, pisząc na adres kontaktowy.",
  ],
  [
    "Reklamacje",
    `Problemy z działaniem serwisu zgłaszaj na ${operator.email}. Opisz, co się stało, i podaj nazwę konta. Odpowiadamy w ciągu 14 dni.`,
  ],
  [
    "Dostępność i odpowiedzialność",
    "Serwis może się zmieniać, mieć przerwy techniczne lub zostać ograniczony ze względów bezpieczeństwa. W zakresie dozwolonym przez prawo operator nie odpowiada za działanie projektów autorów ani usług zewnętrznych. Regulamin nie wyłącza odpowiedzialności, której nie można wyłączyć, ani praw konsumenta.",
  ],
  [
    "Zakończenie umowy i zmiany",
    "Możesz w każdej chwili przestać korzystać z serwisu i usunąć konto w ustawieniach. O istotnych zmianach Regulaminu poinformujemy w serwisie. Aktualna wersja jest zawsze na tej stronie.",
  ],
];

const privacy: Section[] = [
  [
    "Administrator danych",
    `Administratorem danych jest ${operator.name}, ${operator.address}, e-mail: ${operator.email}.`,
  ],
  [
    "Jakie dane przetwarzamy",
    [
      "konto: identyfikator, nazwa, awatar, rola i data utworzenia;",
      "logowanie: Google lub GitHub przekazują identyfikator, nazwę i adres e-mail. E-mail trafia do zaszyfrowanego ciasteczka sesji i nie jest zapisywany w bazie serwisu. Hasła nie otrzymujemy;",
      "treści: projekty, linki, opisy, prompty, grafiki, głosy i zgłoszenia naruszeń;",
      "powiadomienia w serwisie oraz dziennik działań potrzebny do moderacji;",
      "bezpieczeństwo: skrót adresu IP obliczony z tajnym kluczem, zapisywany przy głosie, oraz liczniki limitów. Dostawca hostingu może też prowadzić logi techniczne z adresem IP;",
      "statystyki: dzienne liczby wyświetleń i kliknięć projektów, bez danych o odwiedzających;",
      "analityka, tylko za zgodą: Google Analytics zbiera identyfikator z ciasteczka, odwiedzane strony, źródło wejścia, informacje o urządzeniu i przybliżoną lokalizację.",
    ],
  ],
  [
    "Cele i podstawy prawne",
    [
      "prowadzenie konta i konkursu – wykonanie umowy (art. 6 ust. 1 lit. b RODO);",
      "bezpieczeństwo, moderacja, wykrywanie sztucznych głosów, statystyki dla autorów i archiwum nagród – uzasadniony interes (art. 6 ust. 1 lit. f RODO);",
      "analiza odwiedzin przez Google Analytics – Twoja zgoda (art. 6 ust. 1 lit. a RODO), którą możesz wycofać w każdej chwili;",
      "obowiązki wynikające z przepisów – obowiązek prawny (art. 6 ust. 1 lit. c RODO).",
    ],
    "Podanie danych jest dobrowolne, ale bez logowania nie dodasz projektu ani nie zagłosujesz.",
  ],
  [
    "Co widać publicznie",
    "Przy opublikowanym projekcie widać nazwę autora, awatar, treść zgłoszenia, liczbę głosów i nagrody. Publiczne strony mogą indeksować wyszukiwarki i przechowywać zewnętrzne platformy. Automatycznych decyzji wywołujących skutki prawne nie podejmujemy. Oznaczenie konta jako podejrzanego jest tylko wskazówką dla moderatora.",
  ],
  [
    "Dostawcy i przekazywanie danych",
    "Korzystamy z usług Vercel (hosting), Neon (baza danych), Cloudflare (grafiki) oraz Google i GitHub (logowanie), a za Twoją zgodą także Google Analytics (statystyki odwiedzin). Jeśli włączysz automatyczny zrzut strony, serwis thum.io otrzyma domenę i ścieżkę Twojego projektu. Część dostawców może przetwarzać dane poza Europejskim Obszarem Gospodarczym, na podstawie mechanizmów przewidzianych w RODO.",
    "Nie sprzedajemy danych i nie wysyłamy reklam.",
  ],
  [
    "Ciasteczka i pamięć przeglądarki",
    "Używamy ciasteczek potrzebnych do logowania i bezpieczeństwa. Pamięć przeglądarki zachowuje położenie na liście projektów i zapobiega podwójnemu liczeniu wejść. Miniaplikacje mogą zapisywać w niej ustawienia i wpisane teksty. Ciasteczka analityczne Google Analytics (_ga) zapisujemy tylko po Twojej zgodzie, na okres do 2 lat. Swój wybór zmienisz przyciskiem „Ustawienia cookies” w stopce. Nie używamy ciasteczek reklamowych.",
  ],
  [
    "Jak długo przechowujemy dane",
    "Dane konta i treści przechowujemy do czasu ich usunięcia. Skrót IP znika razem z głosem. Po usunięciu konta usuwamy profil, projekty, głosy, zgłoszenia i powiadomienia. Archiwum nagród (z nazwą autora), dziennik moderacji i zbiorcze liczniki mogą pozostać tak długo, jak trwa konkurs lub jak jest to potrzebne ze względów bezpieczeństwa i obrony roszczeń. Kopie zapasowe i logi dostawców wygasają według ich cykli.",
  ],
  [
    "Usunięcie konta i grafik",
    `Konto usuniesz w ustawieniach. Przesłane grafiki nie są kasowane automatycznie. O ich usunięcie, tak jak o usunięcie pozostałych danych, napisz na ${operator.email}.`,
  ],
  [
    "Twoje prawa",
    "Masz prawo dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia oraz sprzeciwu wobec przetwarzania opartego na uzasadnionym interesie. Możesz złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych.",
    `Wnioski wysyłaj na ${operator.email}. Możemy poprosić o potwierdzenie tożsamości.`,
  ],
  [
    "Zmiany",
    "Politykę aktualizujemy, gdy zmieniają się funkcje, dostawcy lub przepisy. Aktualna wersja jest zawsze na tej stronie.",
  ],
];

export function Legal({ kind }: { kind: "regulamin" | "prywatnosc" }) {
  const rules = kind === "regulamin";
  return (
    <article className="legal">
      <h1>{rules ? "Regulamin" : "Polityka prywatności"}</h1>
      <p>Obowiązuje od {since}.</p>
      {(rules ? terms : privacy).map(([title, ...body], i) => (
        <section key={title}>
          <h2>
            {i + 1}. {title}
          </h2>
          {body.map((part) =>
            Array.isArray(part) ? (
              <ul key={part[0]}>
                {part.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            ) : (
              <p key={part}>{part}</p>
            ),
          )}
        </section>
      ))}
      <p>
        Zobacz też{" "}
        <Link className="gold" href={rules ? "/prywatnosc" : "/regulamin"}>
          {rules ? "Politykę prywatności" : "Regulamin"}
        </Link>
        .
      </p>
    </article>
  );
}
