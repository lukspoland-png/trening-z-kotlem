/* Ćwiczenia, plan tygodnia i układanie treningu na odcinki czasu. */
(function (root) {
  'use strict';

  // strona: 'reka' = ćwiczenie robione osobno na każdą rękę
  // kociol: czy używa ciężaru
  const CW = {
    /* ---------- rozgrzewka ---------- */
    marsz: { n: 'Marsz w miejscu', p: ['rozgrzewka'], c: 'Kolana w górę, ręce pracują',
      t: ['Maszeruj w miejscu i podnoś kolana do wysokości bioder.', 'Pracuj rękami na przemian z nogami.', 'Oddychaj swobodnie i z czasem przyspiesz.'],
      b: ['Odchylanie się do tyłu.', 'Głośne stawianie całej stopy.'], l: 'Podnoś kolana niżej.' },
    ramiona: { n: 'Krążenia ramion', p: ['rozgrzewka'], c: 'Duże, spokojne koła',
      t: ['Stań prosto, brzuch lekko napięty.', 'Rób wyprostowanymi rękami duże koła.', 'W połowie czasu zmień kierunek.'],
      b: ['Wyginanie pleców przy rękach w górze.', 'Szarpanie i zbyt szybkie tempo.'], l: 'Rób mniejsze koła albo jedną ręką naraz.' },
    sklon: { n: 'Skłon z biodrami w tył', p: ['rozgrzewka'], c: 'Biodra w tył, plecy proste',
      t: ['Połóż dłonie na biodrach i lekko ugnij kolana.', 'Cofnij biodra, jak przy domykaniu nimi drzwi za sobą.', 'Gdy poczujesz tył ud, wróć i napnij pośladki.'],
      b: ['Zaokrąglanie pleców.', 'Robienie przysiadu zamiast cofania bioder.'], l: 'Pochylaj się tylko do połowy.' },
    przysiad0: { n: 'Przysiad bez ciężaru', p: ['nogi'], c: 'Całe stopy na podłodze',
      t: ['Stopy na szerokość barków, palce lekko na zewnątrz.', 'Usiądź między biodra, ręce wyciągnij przed siebie.', 'Wstań, odpychając podłogę całymi stopami.'],
      b: ['Odrywanie pięt.', 'Kolana uciekające do środka.'], l: 'Schodź płycej albo siadaj na krzesło.' },
    kot: { n: 'Koci grzbiet', p: ['rozgrzewka'], c: 'Wolno, w rytmie oddechu',
      t: ['Klęknij na czworakach, dłonie pod barkami.', 'Z wydechem wypchnij plecy w górę i schowaj głowę.', 'Z wdechem opuść brzuch i spójrz lekko w przód.'],
      b: ['Uginanie łokci.', 'Mocne zadzieranie głowy.'], l: 'Rób mniejszy ruch.' },

    /* ---------- barki ---------- */
    wyciskanie: { n: 'Wyciskanie nad głowę', p: ['barki'], kociol: 1, strona: 'reka', c: 'Brzuch i pośladki napięte',
      t: ['Trzymaj kocioł przy barku. Nadgarstek prosty, kula oparta o przedramię.', 'Napnij brzuch i pośladki, wypchnij kocioł nad głowę.', 'Zatrzymaj na chwilę i opuść powoli do barku.'],
      b: ['Odchylanie pleców.', 'Zgięty nadgarstek.', 'Bark podciągnięty do ucha.'], l: 'Weź lżejszy kocioł albo pomóż sobie drugą ręką.' },
    wycisknogi: { n: 'Wyciskanie z pomocą nóg', p: ['barki'], kociol: 1, strona: 'reka', c: 'Krótkie ugięcie i mocno w górę',
      t: ['Kocioł przy barku, stopy na szerokość bioder.', 'Ugnij krótko kolana, tułów trzymaj pionowo.', 'Wyprostuj nogi i tym rozpędem wypchnij kocioł. Opuść powoli.'],
      b: ['Za głębokie ugięcie nóg.', 'Pochylanie się do przodu.', 'Szybkie rzucanie kotła na bark.'], l: 'Weź lżejszy kocioł i ćwicz sam rytm.' },
    wyciskklek: { n: 'Wyciskanie w klęku', p: ['barki'], kociol: 1, strona: 'reka', c: 'Tułów pionowo, brzuch napięty',
      t: ['Klęknij na jednym kolanie, od strony ręki z kotłem. Druga stopa z przodu.', 'Napnij pośladek i brzuch.', 'Wypchnij kocioł nad głowę, opuść powoli do barku.'],
      b: ['Wyginanie dolnych pleców.', 'Przechylanie tułowia w bok.'], l: 'Weź lżejszy kocioł, a pod kolano podłóż ręcznik.' },
    halo: { n: 'Krążenia wokół głowy', p: ['barki'], kociol: 1, c: 'Powoli i blisko głowy',
      t: ['Trzymaj kocioł do góry dnem za boki uchwytu, przed klatką.', 'Okrąż nim głowę powoli i blisko.', 'Wróć przed klatkę i zmień kierunek.'],
      b: ['Ruszanie głową zamiast rękami.', 'Wyginanie pleców.', 'Za ciężki kocioł.'], l: 'Weź dużo lżejszy kocioł.' },

    /* ---------- klatka ---------- */
    pompki: { n: 'Pompki', p: ['klatka'], c: 'Ciało proste jak deska',
      t: ['Dłonie trochę szerzej niż barki, ciało w jednej linii.', 'Opuść klatkę, łokcie prowadź skosem do tyłu.', 'Odepchnij podłogę i wróć do góry.'],
      b: ['Opadające biodra.', 'Łokcie szeroko na boki.', 'Wysuwanie głowy w dół.'], l: 'Oprzyj kolana o podłogę albo dłonie o stabilny stół.' },
    pompkikolana: { n: 'Pompki na kolanach', p: ['klatka'], c: 'Prosta linia od kolan do głowy',
      t: ['Oprzyj kolana i dłonie, biodra wypchnij w przód.', 'Opuść klatkę blisko podłogi.', 'Odepchnij się i utrzymaj prosty tułów.'],
      b: ['Wypinanie bioder w górę.', 'Łokcie szeroko na boki.'], l: 'Rób pompki przy ścianie.' },
    podloga: { n: 'Wyciskanie z podłogi', p: ['klatka'], kociol: 1, strona: 'reka', c: 'Nadgarstek nad łokciem',
      t: ['Połóż się na plecach i ugnij kolana. Kocioł podnoś i odkładaj obiema rękami.', 'Zacznij z ramieniem na podłodze i pionowym przedramieniem.', 'Wypchnij kocioł nad klatkę, opuść powoli, aż ramię dotknie podłogi.'],
      b: ['Łokieć daleko od tułowia.', 'Zgięty nadgarstek.', 'Uderzanie łokciem o podłogę.'], l: 'Weź lżejszy kocioł albo trzymaj go obiema rękami.' },
    przenoszenie: { n: 'Przenoszenie za głowę', p: ['klatka'], kociol: 1, c: 'Żebra nisko, ruch powolny',
      t: ['Leż na plecach. Trzymaj mocno boki uchwytu, kocioł nad klatką.', 'Lekko ugnij łokcie i powoli przenieś kocioł za głowę.', 'Zatrzymaj, zanim plecy się oderwą, i wróć nad klatkę.'],
      b: ['Odrywanie dolnych pleców.', 'Za ciężki kocioł.', 'Zbyt szybkie opuszczanie.'], l: 'Weź lżejszy kocioł i skróć ruch.' },

    /* ---------- biceps ---------- */
    uginanie: { n: 'Uginanie oburącz', p: ['biceps'], kociol: 1, c: 'Łokcie przy tułowiu',
      t: ['Stań prosto i złap boki uchwytu obiema rękami.', 'Zegnij łokcie i unieś kocioł do klatki.', 'Opuszczaj około trzech sekund.'],
      b: ['Bujanie tułowiem.', 'Łokcie uciekające do przodu.'], l: 'Weź lżejszy kocioł.' },
    uginanie1: { n: 'Uginanie jedną ręką', p: ['biceps'], kociol: 1, strona: 'reka', c: 'Bez bujania tułowiem',
      t: ['Stań prosto, kocioł w opuszczonej ręce.', 'Zegnij łokieć i trzymaj prosty nadgarstek.', 'Opuść powoli do prawie prostej ręki.'],
      b: ['Zarzucanie kotła biodrem.', 'Zginanie nadgarstka.'], l: 'Pomóż sobie drugą ręką przy podnoszeniu.' },
    uginanieprzysiad: { n: 'Uginanie w przysiadzie', p: ['biceps', 'nogi'], kociol: 1, c: 'Siedź nisko, plecy długie',
      t: ['Zejdź do przysiadu z kotłem trzymanym za boki uchwytu.', 'Zostań nisko. Prostuj i zginaj same łokcie.', 'Gdy nogi mają dość, wstań i odpocznij chwilę.'],
      b: ['Zaokrąglanie pleców.', 'Odrywanie pięt.'], l: 'Siądź płycej albo na krześle.' },
    wioslowanie: { n: 'Wiosłowanie jedną ręką', p: ['biceps', 'plecy'], kociol: 1, strona: 'reka', c: 'Łokieć w stronę biodra',
      t: ['Stań w wykroku, cofnij biodra i oprzyj wolną rękę o udo.', 'Przyciągnij kocioł do biodra, łokieć blisko ciała.', 'Opuść powoli, nie skręcaj tułowia.'],
      b: ['Zaokrąglone plecy.', 'Skręcanie tułowia przy ciągnięciu.'], l: 'Oprzyj wolną rękę o krzesło.' },

    /* ---------- brzuch ---------- */
    deska: { n: 'Deska', p: ['brzuch'], c: 'Napnij brzuch i pośladki',
      t: ['Oprzyj się na przedramionach, łokcie pod barkami.', 'Ustaw ciało w jednej linii od głowy do pięt.', 'Trzymaj napięcie i cały czas oddychaj.'],
      b: ['Opadające lub wypięte biodra.', 'Wstrzymywanie oddechu.'], l: 'Oprzyj kolana o podłogę.' },
    robak: { n: 'Martwy robak', p: ['brzuch'], c: 'Dolne plecy przy podłodze',
      t: ['Leż na plecach, ręce w górze, kolana nad biodrami.', 'Opuść jedną rękę za głowę i wyprostuj przeciwną nogę.', 'Wróć i zmień stronę.'],
      b: ['Odrywanie dolnych pleców.', 'Zbyt szybki ruch.'], l: 'Ruszaj samymi nogami albo samymi rękami.' },
    spiecia: { n: 'Spięcia z kotłem', p: ['brzuch'], kociol: 1, c: 'Łopatki w górę, bez szarpania',
      t: ['Leż z ugiętymi kolanami, kocioł trzymaj na klatce.', 'Z wydechem unieś głowę i łopatki.', 'Zatrzymaj na sekundę i opuść powoli.'],
      b: ['Szarpanie głową.', 'Siadanie do końca z rozpędu.'], l: 'Rób bez kotła, ręce skrzyżuj na klatce.' },
    nogiwgore: { n: 'Opuszczanie nóg', p: ['brzuch'], c: 'Dolne plecy przy podłodze',
      t: ['Leż na plecach, dłonie wzdłuż ciała, nogi w górze.', 'Powoli opuszczaj obie nogi.', 'Zatrzymaj, zanim plecy się oderwą, i wróć.'],
      b: ['Wyginanie dolnych pleców.', 'Opuszczanie nóg z rozpędu.'], l: 'Ugnij kolana i opuszczaj nogi na przemian.' },
    marszkociol: { n: 'Marsz z kotłem przy boku', p: ['brzuch'], kociol: 1, strona: 'reka', c: 'Stój prosto, nie przechylaj się',
      t: ['Trzymaj kocioł w jednej ręce, wzdłuż ciała.', 'Napnij brzuch i maszeruj powoli w miejscu.', 'Barki trzymaj równo przez cały czas.'],
      b: ['Przechylanie się w stronę kotła.', 'Opieranie kotła o nogę.'], l: 'Odrywaj od podłogi same pięty.' },

    /* ---------- nogi ---------- */
    przysiad: { n: 'Przysiad z kotłem', p: ['nogi'], kociol: 1, c: 'Klatka wysoko, pięty na podłodze',
      t: ['Trzymaj kocioł blisko klatki za boki uchwytu.', 'Usiądź między biodra, kolana kieruj tam, gdzie palce stóp.', 'Wstań, odpychając podłogę całymi stopami.'],
      b: ['Odrywanie pięt.', 'Kolana do środka.', 'Zaokrąglone plecy na dole.'], l: 'Schodź płycej albo odłóż kocioł.' },
    ciag: { n: 'Martwy ciąg', p: ['nogi'], kociol: 1, c: 'Biodra w tył, plecy proste',
      t: ['Postaw kocioł między stopami, na wysokości kostek.', 'Cofnij biodra, złap uchwyt i napnij plecy.', 'Wstań, odpychając podłogę. Odłóż tą samą drogą.'],
      b: ['Zaokrąglone plecy.', 'Podnoszenie samymi rękami.', 'Odchylanie się na górze.'], l: 'Postaw kocioł na stabilnym podwyższeniu.' },
    wymach: { n: 'Wymach oburącz', p: ['nogi'], kociol: 1, c: 'Siła idzie z bioder',
      t: ['Cofnij biodra i zamachnij kotłem wysoko między udami.', 'Szybko wyprostuj biodra, kocioł sam wyleci do wysokości klatki.', 'Pozwól mu opaść i dopiero wtedy cofnij biodra.'],
      b: ['Podnoszenie kotła barkami.', 'Robienie przysiadu.', 'Zaokrąglanie pleców.'], l: 'Zamień na martwy ciąg, aż ruch bioder będzie pewny.' },
    wykrok: { n: 'Wykrok w tył', p: ['nogi'], kociol: 1, c: 'Raz jedna, raz druga noga',
      t: ['Trzymaj kocioł blisko klatki.', 'Zrób krok w tył i zejdź, aż tylne kolano będzie tuż nad podłogą.', 'Odepchnij się przednią nogą, wróć i zmień nogę.'],
      b: ['Kolano przedniej nogi do środka.', 'Uderzanie tylnym kolanem o podłogę.', 'Za krótki krok.'], l: 'Odłóż kocioł i trzymaj się ściany.' },
    mostek: { n: 'Mostek z kotłem', p: ['nogi'], kociol: 1, c: 'Na górze napnij pośladki',
      t: ['Leż na plecach, stopy blisko pośladków, kocioł trzymaj na biodrach.', 'Unieś biodra, aż tułów i uda będą w jednej linii.', 'Zatrzymaj na sekundę i opuść powoli.'],
      b: ['Wyginanie dolnych pleców.', 'Odrywanie pięt.'], l: 'Rób bez kotła.' },

    /* ---------- rozciąganie ---------- */
    biodro: { n: 'Rozciąganie bioder', p: ['rozciąganie'], c: 'W połowie zmień nogę',
      t: ['Klęknij na jednym kolanie, druga stopa z przodu.', 'Napnij pośladek i przesuń biodra lekko w przód.', 'Oddychaj spokojnie. W połowie czasu zmień nogę.'],
      b: ['Wyginanie dolnych pleców.', 'Dociskanie mimo bólu.'], l: 'Podłóż pod kolano ręcznik.' },
    klatkaroz: { n: 'Otwieranie klatki', p: ['rozciąganie'], c: 'Ręce za plecami, barki w dół',
      t: ['Spleć dłonie za plecami.', 'Ściągnij łopatki i odsuń ręce od pleców.', 'Trzymaj lekko i oddychaj.'],
      b: ['Wysuwanie głowy w przód.', 'Wyginanie dolnych pleców.'], l: 'Trzymaj za plecami ręcznik.' },
    dziecko: { n: 'Pozycja dziecka', p: ['rozciąganie'], c: 'Rozluźnij plecy i barki',
      t: ['Klęknij i usiądź na piętach.', 'Wyciągnij ręce daleko przed siebie i opuść głowę.', 'Oddychaj głęboko w plecy.'],
      b: ['Napinanie karku.', 'Dociskanie bioder na siłę.'], l: 'Podłóż poduszkę między pięty a biodra.' },
    oddech: { n: 'Spokojny oddech', p: ['rozciąganie'], c: 'Wdech nosem, długi wydech',
      t: ['Połóż się na plecach i ugnij kolana.', 'Połóż dłoń na brzuchu.', 'Wdech przez 4 sekundy, wydech przez 6.'],
      b: ['Oddychanie samą górą klatki.', 'Pośpiech.'], l: 'Oddychaj w swoim tempie.' }
  };

  const ROZGRZEWKA = ['marsz', 'ramiona', 'kot', 'sklon', 'przysiad0'];
  const KONIEC = ['biodro', 'klatkaroz', 'dziecko', 'oddech'];

  // Indeks = Date.getDay(): 0 niedziela … 6 sobota
  const PLAN = [
    { d: 'Niedziela', s: 'Nd', n: 'Lekki dzień', partie: [], lekki: 1, o: 'Weź lżejszy kocioł niż zwykle. Dziś liczy się spokojny ruch.', a: ['halo', 'robak'], b: ['mostek', 'przysiad0'] },
    { d: 'Poniedziałek', s: 'Pn', n: 'Barki i brzuch', partie: ['barki', 'brzuch'], a: ['wyciskanie', 'deska'], b: ['halo', 'robak'] },
    { d: 'Wtorek', s: 'Wt', n: 'Nogi i biceps', partie: ['nogi', 'biceps'], a: ['przysiad', 'wioslowanie'], b: ['mostek', 'uginanie'] },
    { d: 'Środa', s: 'Śr', n: 'Klatka i brzuch', partie: ['klatka', 'brzuch'], a: ['pompki', 'nogiwgore'], b: ['podloga', 'spiecia'] },
    { d: 'Czwartek', s: 'Cz', n: 'Nogi i biceps', partie: ['nogi', 'biceps'], a: ['wymach', 'uginanie1'], b: ['wykrok', 'uginanieprzysiad'] },
    { d: 'Piątek', s: 'Pt', n: 'Barki i klatka', partie: ['barki', 'klatka'], a: ['wycisknogi', 'przenoszenie'], b: ['wyciskklek', 'podloga'] },
    { d: 'Sobota', s: 'So', n: 'Nogi i brzuch', partie: ['nogi', 'brzuch'], a: ['ciag', 'marszkociol'], b: ['przysiad', 'deska'] }
  ];

  const POZIOMY = {
    latwy: { n: 'Łatwy', rundy: 3, praca: 30, strona: 20, przerwa: 35, zamien: { pompki: 'pompkikolana', wymach: 'ciag' } },
    sredni: { n: 'Średni', rundy: 3, praca: 40, strona: 25, przerwa: 30, zamien: {} },
    mocny: { n: 'Mocny', rundy: 4, praca: 40, strona: 25, przerwa: 20, zamien: {} }
  };
  const LEKKI = { rundy: 3, praca: 30, strona: 20, przerwa: 30 };

  function parametry(dzien, poziom) {
    const p = POZIOMY[poziom];
    return PLAN[dzien].lekki ? Object.assign({}, p, LEKKI) : p;
  }

  function bloki(dzien, poziom) {
    const z = parametry(dzien, poziom).zamien;
    return [PLAN[dzien].a, PLAN[dzien].b].map(function (b) { return b.map(function (id) { return z[id] || id; }); });
  }

  /* Zwraca listę odcinków: {typ, id, s, runda, rundy, strona, opis}
     typ: start | rozgrzewka | praca | przerwa | zmiana | koniec */
  function ulozTrening(dzien, poziom) {
    const p = parametry(dzien, poziom), o = [];
    o.push({ typ: 'start', id: ROZGRZEWKA[0], s: 10, opis: 'Przygotuj się' });
    ROZGRZEWKA.forEach(function (id) { o.push({ typ: 'rozgrzewka', id: id, s: 35 }); });
    const serie = [];
    bloki(dzien, poziom).forEach(function (blok) {
      for (let r = 1; r <= p.rundy; r++) blok.forEach(function (id) { serie.push({ id: id, runda: r, rundy: p.rundy }); });
    });
    serie.forEach(function (x, i) {
      o.push({ typ: 'przerwa', id: x.id, s: i ? p.przerwa : 20, opis: i ? 'Przerwa' : 'Weź kocioł' });
      const b = { typ: 'praca', id: x.id, runda: x.runda, rundy: x.rundy };
      if (CW[x.id].strona) {
        o.push(Object.assign({ s: p.strona, strona: 'prawa' }, b));
        o.push({ typ: 'zmiana', id: x.id, s: 5, strona: 'lewa', opis: 'Zmień rękę' });
        o.push(Object.assign({ s: p.strona, strona: 'lewa' }, b));
      } else o.push(Object.assign({ s: p.praca }, b));
    });
    o.push({ typ: 'przerwa', id: KONIEC[0], s: 20, opis: 'Odłóż kocioł' });
    KONIEC.forEach(function (id) { o.push({ typ: 'koniec', id: id, s: 30 }); });
    return o;
  }

  function czas(odcinki) { return odcinki.reduce(function (a, x) { return a + x.s; }, 0); }

  root.DANE = { CW: CW, PLAN: PLAN, POZIOMY: POZIOMY, ROZGRZEWKA: ROZGRZEWKA, KONIEC: KONIEC, parametry: parametry, bloki: bloki, ulozTrening: ulozTrening, czas: czas };
})(typeof window !== 'undefined' ? window : globalThis);
