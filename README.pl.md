# Zdaj Egzamin INF

Polski · [English](README.md)

Polskojęzyczna pracownia do przygotowania do kwalifikacji **INF.03**, z planem rozszerzenia o INF.04. Czytaj oryginalne arkusze, rozwiązuj zadania lokalnie i ćwicz na opublikowanych przykładach pytań CKE.

Nowe próby korzystają z **17 oryginalnych arkuszy praktycznych CKE i 67 opublikowanych pytań CKE**, wspartych 12 lekcjami objaśniającymi. PDF-y z archiwów zewnętrznych są wyraźnie oznaczone jako kopie. Wcześniejsze autorskie zadania i pytania pozostają dla zgodności starych prób i testów mechanizmu sprawdzania.

[Najnowsze informacje o wydaniu](docs/releases/v3.0.0.md).

### Pierwsza wizyta i codzienna nauka

Otwórz `/` lub wróć do prezentacji przez `/start`. Przycisk **Zacznij naukę** otwiera trzy kroki na stronie `/plan`. Wybierz poziom pomocy, datę egzaminu albo **Jeszcze nie wiem** oraz czas nauki dziennie. **Pomiń** otworzy panel bez zmiany ustawień. Datę możesz dodać później.

Jeśli w przeglądarce masz zapisany plan, próbę lub ukończoną lekcję, przy kolejnej wizycie zobaczysz od razu panel `/nauka`. Postęp i poziom pomocy są w IndexedDB, a plan nauki w localStorage. Przed zmianą przeglądarki wyeksportuj prace w **Moje prace**. W nowej przeglądarce ustaw plan dnia osobno.

**Na dziś** korzysta z lokalnych reguł bez AI. Gdy do egzaminu zostało od 1 do 7 dni i masz co najmniej 30 minut dziennie, pierwszeństwo ma dostępny trening praktyczny. W pozostałych przypadkach panel proponuje zaległe powtórki i powrót do rozpoczętej pracy. W katalogu zobaczysz postępy w modułach. W widoku **Projekt** możesz wybrać edytor, podgląd lub oba widoki. Na egzaminie obowiązują dotychczasowe zasady czasu i dostępu do pomocy.

## Możliwości

- W [Kursach](https://zdajegzamin.sbs/nauka/kursy) możesz niezależnie uczyć się HTML i CSS, JavaScript oraz PHP z SQL. Lekcje łączą podręcznik z praktyką ze sprawdzonych arkuszy CKE. Każdy kurs kończy praca z wybranej technologii. Postęp jest zapisywany w przeglądarce i trafia do kopii zapasowej. Ćwiczenia PHP i SQL wskazują, jak uruchomić projekt lokalnie w XAMPP.

- **Powtórz błędy** w **Na dziś**, **Teorii** i **Moich pracach** korzysta z jednej kolejki i podaje do pięciu pytań CKE z tej przeglądarki. Po poprawieniu błędu pytanie wraca po dwóch dniach kalendarzowych. Poprawna odpowiedź w dowolnej oddanej serii w dniu powtórki lub później kończy powtórkę. Kolejny błąd rozpoczyna cykl od nowa.
- **Przećwicz ten etap** w raporcie zakończonej próby praktycznej otwiera właściwy etap kursu z kopią plików, gdy oznaczysz rezultat jako częściowy lub brakujący.
- [Podręcznik](docs/handbook.md) omawia PHP w XAMPP, formularze POST, MariaDB, wyświetlanie wyników i diagnozowanie błędów.
- **Na dziś** pozwala wybrać temat teorii przy pierwszej wizycie. Po oddaniu serii proponuje pytania do powtórki, powrót do zapisanej praktyki lub krótkie ćwiczenie. W opcjonalnych ustawieniach **Planu nauki** zapiszesz termin egzaminu i dzienny czas nauki w tej przeglądarce. Oznaczenie wyniku SQL lub PHP jako „Częściowo” lub „Brak” po próbnym egzaminie może podpowiedzieć krok z innego arkusza CKE.
- **Mam 15 minut** oferuje `JOIN` w arkuszach **Chat** i **Baza Smoków**, `GROUP BY` w **Poziomach rzek** i **Moich zadaniach**, `ORDER BY … LIMIT` w **Systemach liczbowych** i **Grach komputerowych**, nazwę kolumny (`AS`) w **Atlasie drzew** i **Islandii** oraz PHP `POST` w **Poziomach rzek**. Ćwiczenia SQL sprawdzają budowę zapytania i zapisują szkic lokalnie. Ćwiczenie PHP otwiera jeden krok kursu z gotowym formularzem i odsyła do oryginalnego arkusza.
- **Baza i PHP** wykonuje zaznaczenie lub cały szkic SQL na Twojej bazie MariaDB. Otwórz stronę PHP, używaj odnośników do plików projektu i wysyłaj formularze tekstowe w podglądzie. Każde uruchomienie zaczyna od czystej bazy. W trybie **Nauka** w kursie **Poziomy rzek** możesz porównać wynik zapytania 3 na zaimportowanych danych i zobaczyć różnice w kolumnach lub wierszach. Zobacz [uruchomienie lokalne](docs/local-development.md#php-and-sql-workbench) i [ograniczony pilotaż publiczny](docs/checking.md#limited-public-runtime-pilot).
- Trzy poziomy przygotowania oraz **Nauka**, **Trening** i praktyczny **Egzamin**.
- **Kontrola stanowiska przed egzaminem** pokazuje materiały i narzędzia do danego arkusza przed włączeniem zegara na zapoznanie się z zadaniem. Dla arkuszy z SQL lub PHP podaje dostępność uruchamiania w przeglądarce i odsyła do instrukcji konfiguracji XAMPP.
- **Egzamin** odbywa się na symulowanym stanowisku: najpierw 10 minut na zapoznanie się z arkuszem (otwarty jest tylko PDF), potem 150 minut pracy. Ćwiczeniowy numer zdającego nazywa folder z wynikami i archiwum `<numer>.zip`; prawdziwy PESEL jest odrzucany. Pasek zadań przełącza arkusz, projekt, bazę i folder oraz pokazuje pozostały czas. Podpowiedzi, kryteria i linki zewnętrzne są ukryte do oddania pracy, a przed „nagraniem płyty” folder jest porównywany z listą z arkusza. Zacznij przyciskiem **Próbny egzamin** w **Arkuszach** albo wylosuj arkusz na stronie **Jak wygląda egzamin**.
- **Kryteria oceniania — wiersz po wierszu** w raporcie po oddaniu pracy pokazują oficjalne zasady oceniania arkusza kryterium po kryterium, dla jedenastu arkuszy: Poziomy rzek (39 kryteriów), Chat (40 kryteriów), Firma IT (42 kryteria), Salon kosmetyczny (35 kryteriów), Motocykle (35 kryteriów), Kursy komputerowe (40 kryteriów), Systemy liczbowe (40 kryteriów), Panele podłogowe (40 kryteriów), Wędkowanie (34 kryteria), Gry komputerowe (41 kryteriów) i Islandia (37 kryteriów). Kryteria, które da się sprawdzić w zapisanych plikach bez uruchamiania PHP, są oznaczone jako **Potwierdzone automatycznie**. Pozostałe oceniasz sam (**Spełnione** lub **Niespełnione**), a ustalenia platformy służą jako podpowiedzi. Gdy ocenisz wszystkie, zobaczysz szacunek na tle progu 75% części praktycznej. To Twoja ocena wsparta kontrolami platformy, nie wynik CKE. Szczegóły: [kryteria oceniania](docs/checking.md#marking-criteria-in-the-exam-report).
- **Mapa gotowości** na stronie **Nauka** podsumowuje ostatnią próbę każdego arkusza z kryteriami w podziale na obszary (baza danych, zawartość, działanie, CSS, skrypt, grafika), 40 ostatnich odpowiedzi z teorii na tle progu 50% i szacunek części praktycznej na tle progu 75%, a także wskazuje najsłabszy obszar. Oceny kryteriów trafiają do kopii postępu. Szczegóły: [mapa gotowości](docs/checking.md#readiness-map).
- Edytor projektu, odizolowany podgląd HTML/CSS/JavaScript, import/eksport ZIP i lokalny zapis zakończenia pracy. Obecne arkusze CKE nie mają automatycznej oceny; zakończenie nie przyznaje punktów.
- Podgląd oryginalnych PDF z nawigacją po stronach i oddzielnymi wskazówkami do czytania. W trybie Egzamin wskazówki są ukryte do zakończenia pracy. Więcej: [oryginalne PDF i wskazówki](docs/reading-exam-pdfs.md).
- Nauka na jednym rosnącym projekcie dla siedemnastu arkuszy: krótkie wyjaśnienie i mała zmiana rzeczywistych plików. Przejście do innego kroku nie zastępuje kodu. HTML/CSS mają kontrole z wyjaśnieniem, wybrane zachowania JavaScript sprawdza osobny wykonawca, a PHP, SQL i grafika mają jawną kontrolę ręczną. Wersja kursu, plik, kursor i projekt zapisują się lokalnie. `!` + Tab tworzy podstawowy HTML. Dawne notatniki pozostają w archiwum; przykłady i [gotowe rozwiązania](docs/solution-sources.md) są oddzielone od projektu i niedostępne przed zakończeniem Egzaminu.
- W trybie **Nauka** możesz przejść od wyniku sprawdzenia do swojego kodu. **Pokaż w kodzie** zaznacza konkretny fragment, a **Otwórz plik** otwiera plik do samodzielnego sprawdzenia. Po zmianie wybierz **Sprawdź ponownie**.
- Badaj własną statyczną stronę w niezakończonej próbie **Nauka** przyciskiem **Zbadaj stronę**. Wybierz element w podglądzie lub na liście dostępnej z klawiatury, aby otworzyć jego HTML w edytorze. Krótkie objaśnienie pokazuje pasujące reguły CSS, rzeczywiste wartości w podglądzie i podpisany model pudełkowy; odnośniki CSS prowadzą do Twoich deklaracji. **Pokaż odstępy** podświetla obsługiwaną geometrię odstępów. Na telefonie wybór otwiera **Kod**, a **Wróć do podglądu** przywraca podgląd. Escape kończy badanie. Inspektor działa lokalnie, zachowuje kod i historię cofania oraz nie przyznaje punktów.
- **Zmień i zrozum** łączy małą zmianę HTML/CSS z jej wynikiem w obsługiwanych krokach trybu **Nauka**. Przeczytaj krótkie objaśnienie, opcjonalnie przewidź wynik i samodzielnie zmień kod. **Porównaj przed i po** przełącza stronę z zapisanego punktu kroku oraz stronę bieżącą; **Co zmieniłem?** pokazuje zmienione linie. Przełączanie widoków nie zastępuje kodu. Jawne przywrócenie najpierw zachowuje nowszą pracę jako oddzielny projekt w **Moje prace**. Punkty i przewidywania pozostają w przeglądarce i trafiają do kopii postępu. Więcej: [porównanie i bezpieczne przywracanie](docs/change-understand.md).
- Edytor podpowiada skróty Emmet w HTML, także we fragmentach HTML w plikach PHP. Wpisz `div` lub `ul>li*3` i naciśnij Tab, aby rozwinąć skrót. Cofnięcie zmiany przywróci wpisany skrót.
- **Pisz szybciej** uczy skrótów HTML przy odpowiednich krokach niezakończonych kursów **Nauka**. Poznaj `link:css`, zagnieżdżanie, tekst, powtarzanie i grupowanie przez krótkie objaśnienia i rozwijane przykłady HTML. **Skróty HTML** to opcjonalna ściąga wewnątrz lekcji; **Kopiuj skrót** kopiuje wyłącznie do schowka. Nazwy plików dopasuj samodzielnie do arkusza, a poprawny istniejący kod zachowaj. Nie ma osobnego trenażera, skrótów właściwości CSS ani nowych warunków zaliczenia. Więcej: [nauka Emmet](docs/emmet-learning.md).
- Interfejs Liquid Glass z pięcioma sekcjami: **Nauka**, **Arkusze**, **Teoria**, **Moje prace**, **Pytania i odpowiedzi** (FAQ). Lekcja, edytor i podgląd są obok siebie, a na mniejszych ekranach mają podpisane zakładki.
- Wygodniejsza **Nauka** na laptopach oraz monitorach Full HD i QHD. **Krok** skupia instrukcję i sprawdzanie, **Pomoc** zawiera przykłady i Emmet, a **Eksperyment** otwiera **Zmień i zrozum**, gdy jest dostępne. Pliki są w poziomym pasku; na laptopie **Kod / Podgląd** współdzielą prawy panel, na szerszym ekranie widać oba. Przełączanie narzędzi zachowuje pliki i historię cofania edytora.
- Motyw jasny, ciemny i systemowy z zapamiętaniem wyboru w przeglądarce. Przełącznik jest w nawigacji i w projekcie; oryginalne PDF i podglądy stron zachowują własne kolory.
- [51 sprawdzonych odpowiedzi FAQ](docs/faq.md) w ośmiu grupach, z wyszukiwaniem, bezpośrednimi linkami, źródłami i datami sprawdzenia zasad egzaminu. Kategoria XAMPP i MariaDB zawiera zrzuty z Windows, rozwiązania problemów z Apache, PHP i bazą oraz próbę domową z plikiem SQL do pobrania. Administrator publikuje kolejne wersje przez formularz.
- Osiem samodzielnych kursów obejmuje HTML i CSS, JavaScript, PHP z SQL, relacyjne bazy danych, grafikę rastrową, układy CSS, kalkulatory i galerie w JavaScript. W każdym są krótkie ćwiczenia i praca końcowa oparta na części sprawdzonego arkusza CKE.
- W teorii masz wszystkie zadania części pisemnej INF.03, które opublikowała CKE: 27 różnych przykładów z dwóch informatorów z 2022 r. i 40 zadań z arkusza przykładowego z 2024 r. Arkuszy z sesji CKE nie publikuje. Możesz wybrać temat, krótką serię albo wszystkie 67 pytań. Redakcja serwisu sprawdziła odpowiedzi do arkusza z 2024 r. i opisała rozbieżności w drukowanych kluczach. [Źródła teorii](docs/sources.md#published-theory-examples)
- **Test jak na egzaminie** losuje 40 opublikowanych zadań CKE na 60 minut treningu w układzie opisanym w informatorze. Zadania możesz rozwiązywać w dowolnej kolejności, sprawdzać liczbę brakujących odpowiedzi i oddać po zaznaczeniu wszystkich.
- **Co nowego** pokazuje opublikowane wydania po polsku. Publiczny serwer udostępnia też `robots.txt` i `sitemap.xml`.
- Postęp i szkice przechowywane w przeglądarce oraz eksport kopii zapasowej. Bez kont uczniów i automatycznej synchronizacji urządzeń.
- Panel administratora pod `/admin`: wersje materiałów, katalog źródeł, zarządzanie sprawdzaniem i zbiorcza statystyka działania. W stopce jest kontakt do [właściciela](https://t.me/tutuu9), bez skrótu do administracji.
- Opcjonalny asystent DeepSeek, niedostępny bez klucza i włączenia przez administratora. Czyta oryginalny arkusz, pliki ucznia i wyniki lokalnych kontroli, wskazuje błąd i go wyjaśnia; nie uruchamia kodu i nie wystawia oceny. Początkowy budżet aplikacji wynosi **2 USD łącznie**, bez automatycznego odnowienia.

Interfejs i materiały są po polsku, dokumentacja techniczna po angielsku. Projekty pozostają w przeglądarce; jawne sprawdzenie zachowania skryptu przesyła tymczasowo kod do wykonawcy. Administrator nie otrzymuje trwałej historii prac ucznia. Szczegóły: [architektura](docs/architecture.md) i [sprawdzanie](docs/checking.md).

Aby wybrać element z klawiatury, użyj listy **Element strony**, a następnie przycisku **Pokaż element**. Badanie strony wyłącza JavaScript ucznia; **Uruchom JS** kończy badanie i uruchamia zwykły odizolowany podgląd. Można badać HTML zapisany poza blokami PHP, ale wynik PHP nie jest wykonywany. Inspektor oddziela pasujące reguły źródłowe od wartości obliczonych przez przeglądarkę. Nieobsługiwane konstrukcje CSS i ograniczenia geometrii są opisane zamiast wskazywania przypadkowej lokalizacji lub reguły. Zmiana plików, kroku lekcji lub strony podglądu usuwa stare zaznaczenie. Dotychczasowe projekty i kopie zapasowe nie wymagają migracji.

## Uruchomienie lokalne

Potrzebujesz Node.js **24.13 lub nowszego z linii 24.x**, npm oraz Docker Desktop z kontenerami Linux/WSL2 w Windows. Uruchamiaj polecenia w katalogu głównym repozytorium.

```powershell
npm ci
npm run setup:local
npm run db:generate
docker compose up -d postgres
npm run db:migrate
npm run db:seed
npm run sandbox:build
npm run dev
```

Aby korzystać z zachowanej infrastruktury sprawdzania, uruchom jej proces w drugim terminalu:

```powershell
npm run worker
```

Otwórz [lokalną stronę](http://127.0.0.1:5173). API działa na porcie 3001, a PostgreSQL projektu na 54329. `setup:local` tworzy prywatny `.env` z losowymi lokalnymi sekretami i nie nadpisuje istniejącej konfiguracji. Nie tworzy administratora ani nie ustawia płatnego klucza API.

Administratora utworzysz w interaktywnym terminalu:

```powershell
npm run admin:create
```

Aby uruchomić aplikację w kontenerach, wykonaj `npm ci` i `npm run setup:local`, aby przygotować `.env`, a następnie `docker compose up --build`. Compose buduje aplikację i obraz środowiska sprawdzającego, wykonuje migracje oraz dodaje materiały. Osobne `npm run sandbox:build` jest potrzebne tylko w opisanym wyżej trybie programistycznym lub przy niezależnych testach sprawdzania. Otwórz [stronę kontenerową](http://localhost:8080). Dostęp do gniazda Docker ma wyłącznie zaufany proces sprawdzający. Więcej informacji znajduje się w [instrukcji lokalnej](docs/local-development.md).

## Weryfikacja

```powershell
npm run check
npm run build
npm run test:integration
npm run test:e2e
npm run test:site-config
```

Testy integracyjne wymagają PostgreSQL projektu i wygenerowanego klienta Prisma. Testy API tworzą osobną testową bazę; testy sprawdzającego wymagają obrazu sandbox. Wymagania testów przeglądarkowych opisuje [instrukcja lokalna](docs/local-development.md). Lista poleceń opisuje sposób kontroli, a nie certyfikację dowolnego środowiska.

## Źródła i ograniczenia

Każde nowe zadanie praktyczne i pytanie teoretyczne odsyła do zweryfikowanego, opublikowanego dokumentu CKE. Źródło oficjalne i kopia z archiwum są wyraźnie rozróżnione. Katalog opisuje brakujące pliki, nieustalone prawa i zakres wsparcia. Podgląd pobiera sprawdzone PDF bez przepisywania ich treści i bez trwałego zapisu kopii na serwerze. Repozytorium nie zawiera cudzych archiwów egzaminacyjnych. Zobacz [rejestr źródeł](docs/sources.md).

Pula teorii obejmuje opublikowane przykłady, które pokrywają część programu. Pominięto pytanie z informatora wymagające filmu i zadanie z arkusza, w którym podano sprzeczne rozszerzenia obrazu. Objaśnienie nieścisłości CSS zachowuje opublikowaną treść i klucz informatora. Kursy są powiązane z wymaganiami PDF; przykłady i cudze rozwiązania nie są certyfikowanymi pracami. Gdy pracownia jest niedostępna, uruchom PHP i SQL we własnym środowisku. Gotowy projekt porównaj z oryginalnym arkuszem. Kontrole edukacyjne nie wystawiają punktów CKE.

Profil programistyczny Windows **nie stanowi potwierdzenia gotowości do publicznego uruchamiania obcego kodu**. Publiczne sprawdzanie wymaga profilu Linux/gVisor oraz oddzielnych testów izolacji i zasobów. Oddzielny [profil wdrożenia serwisu](docs/site-deployment.md) udostępnia kursy, PDF, teorię, edytor i przeglądarkowe kontrole HTML/CSS bez procesu wykonującego kod. DeepSeek można włączyć osobno dla API, z prywatnym kluczem, zgodą ucznia i istniejącą kontrolą budżetu; inicjalizacja pozostawia AI wyłączone. Compose korzysta z gotowego obrazu; wdrożenie pozostaje ręczną, zatwierdzoną operacją: właściciel ręcznie uruchamia workflow GitHub Actions `Deploy public site` dla commita z `main`, który przeszedł Checks. `test:site-config` sprawdza obie konfiguracje na sztucznych danych i wymaga narzędzia Docker Compose.

## Struktura projektu

- `apps/web`, `apps/api`, `apps/worker`: interfejs, API NestJS i zaufany proces sprawdzający.
- `packages/shared`, `packages/content`, `packages/database`, `packages/checker`: kontrakty, treści, zapis danych i sprawdzanie.
- `fixtures/content`: alternatywne poprawne rozwiązania i celowe błędy; nie są częścią danych wysyłanych uczniowi.
- `docs`: dokumentacja [formatu treści](docs/content-format.md), [architektury](docs/architecture.md), [sprawdzania](docs/checking.md) i [rozwoju](docs/roadmap.md).

Zasady współpracy opisuje [CONTRIBUTING.md](CONTRIBUTING.md). Kod, komentarze objaśniające i autorskie dane testowe są dostępne na [licencji MIT](LICENSE); arkusze CKE oraz pozostałe materiały zewnętrzne zachowują własny status. Licencje fontów znajdują się w [informacjach o składnikach zewnętrznych](docs/third-party-notices.md).
