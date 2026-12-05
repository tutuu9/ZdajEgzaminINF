import type { QuestionRevision } from '@zdaj/shared';

export const informaticsInformatorSource = {
  id: 'cke-inf03-informatyk-2022',
  url: 'https://bip.cke.gov.pl/attachments/download/8553',
  sourceLabel: 'CKE — informator technik informatyk, przykładowe pytania INF.03',
  sha256: 'dd541354cf2d2cd2fcec5b6d5868975786e3e2424a0301caa698fe5aba570bfd',
} as const;

// The remaining INF.03 examples also appear in the technik programista informator.
export const informaticsInformatorQuestion: QuestionRevision = {
  id: 'cke-inf03-informatyk-2022-q23',
  version: 1,
  topicId: 'tools',
  level: 'intermediate',
  prompt: 'Przykład 23 — Przekazywanie pakietów między sieciami',
  options: [
    { id: 'a', text: 'A', explanation: 'Koncentrator powtarza sygnał do pozostałych portów.' },
    { id: 'b', text: 'B', explanation: 'Router przekazuje pakiety IP między sieciami.' },
    {
      id: 'c',
      text: 'C',
      explanation: 'Podstawową funkcją przełącznika jest przekazywanie ramek w sieci lokalnej.',
    },
    {
      id: 'd',
      text: 'D',
      explanation: 'Punkt dostępowy zapewnia klientom Wi-Fi dostęp do sieci lokalnej.',
    },
  ],
  correctOptionId: 'b',
  explanation:
    'Objaśnienie platformy: w kluczu wydrukowano D (punkt dostępowy). W tym ćwiczeniu redakcja przyjmuje B (router), ponieważ przekazywanie pakietów IP między sieciami jest funkcją routera według RFC 1812, sekcja 2.2.3. Oryginał CKE zachowuje wydrukowany klucz.',
  reference: informaticsInformatorSource.url + '#page=34',
  source: {
    catalogId: informaticsInformatorSource.id,
    url: informaticsInformatorSource.url,
    page: 34,
    questionNumber: 23,
    top: 0.308,
    bottom: 0.442,
  },
};
