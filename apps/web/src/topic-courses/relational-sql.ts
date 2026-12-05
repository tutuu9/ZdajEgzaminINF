import { XAMPP_START } from '../xampp-help';
import type { TopicCourse } from './types';

const atlas = { taskId: 'inf03-11-26-06-sg', taskVersion: 1, guideVersion: 1 };
const notes = { taskId: 'inf03-02-25-06-sg', taskVersion: 1, guideVersion: 1 };
const rivers = { taskId: 'inf03-03-24-06-sg', taskVersion: 1, guideVersion: 1 };

export const relationalSqlCourse: TopicCourse = {
  id: 'relacyjne-bazy',
  title: 'Zapytania i relacyjne bazy danych',
  description: 'Ćwicz wybieranie, łączenie i grupowanie danych na bazach z arkuszy CKE.',
  help: { href: XAMPP_START, label: 'Uruchom lokalną bazę w XAMPP' },
  lessons: [
    {
      id: 'filtrowanie',
      title: 'Wybierz kolumny i zawęź wynik',
      explanation:
        'Po zaimportowaniu bazy z materiałów Atlasu drzew sprawdź nazwy kolumn. Zapisz pierwsze zapytanie i porównaj wynik z wymaganiem dla drzew iglastych. Odczyt nie zmienia danych.',
      reading: { book: 'sql', chapter: 'warunki', label: 'Warunki i filtrowanie w SQL' },
      paper: { ...atlas, page: 2, step: 'queries', activity: 'conifers' },
    },
    {
      id: 'relacja',
      title: 'Połącz wodowskazy z pomiarami',
      explanation:
        'W jednej tabeli jest opis wodowskazu, w drugiej odczyt. Wybierz pasujące rekordy przez JOIN po kluczu, a datę ogranicz w WHERE. W phpMyAdmin sprawdź, czy liczba wierszy pasuje do jednego dnia.',
      reading: { book: 'sql', chapter: 'relacje', label: 'Klucze i łączenie tabel' },
      paper: { ...rivers, page: 2, step: 'queries', activity: 'query-two' },
    },
    {
      id: 'agregacja',
      title: 'Pogrupuj notatki',
      explanation:
        'Najpierw zdecyduj, co ma oznaczać jeden wiersz wyniku. Dobierz kolumnę grupowania i funkcję agregującą, a potem sprawdź nagłówki i wynik na danych z arkusza Moje zadania.',
      reading: { book: 'sql', chapter: 'agregaty', label: 'Agregaty i GROUP BY' },
      paper: { ...notes, page: 2, step: 'queries', activity: 'group' },
    },
  ],
  project: {
    id: 'projekt',
    title: 'Przygotuj komplet zapytań do Poziomów rzek',
    explanation:
      'Zaimportuj oryginalny plik baza.sql do osobnej lokalnej bazy. Napisz cztery zapytania z arkusza, zapisz je w kwerendy.txt i porównaj wyniki oraz zrzuty z wymaganiami. Zmiana progu i daty powinna zmieniać odpowiednie wiersze.',
    reading: { book: 'sql', chapter: 'select', label: 'Budowa zapytania SELECT' },
    paper: { ...rivers, page: 2, step: 'queries' },
  },
};
