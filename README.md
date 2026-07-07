# BIOINFORMATIKA – PODOBNOST DNA SEKVENCÍ

Zpracovala: **Aneta Potomská**\
Projekt byl vypracován do předmětu **NI-VMM**. 

## Popis projektu

### Zadání

Cílem projektu je vytvoření aplikace, která vyhledá v databázi DNA sekvencí takové sekvence, které jsou podobné vstupní DNA sekvenci. K tomu bylo zapotřebí implementovat podobnost pomocí tzv. globálního i lokálního zarovnání.

Zadání pro tuto práci lze najít na školním [moodle](https://moodle-vyuka.cvut.cz/pluginfile.php/820003/mod_page/content/127/i-1.pdf).

### Vstup

- **DNA sekvence (řetězec)** dodaná uživatelem prostřednictvím souboru (.txt, .ffn) nebo textového pole.
- Zvolená metoda (globální nebo lokální zarovnání).
- Specifikace datasetu:
    - Název 
    - Počet řetězců z dané datové sady
    - Počet prvních písmen z každého uvažovaného řetězce datové sady
- Specifikace výsledku
    - Horní omezení na počet nejbližších sousedů (threshold)
    - Minimální skóre podobnosti
    - Hodnota match, určující ve výpočtu skóre při stejném písmenu.
    - Hodnota mismatch, určující ve výpočtu skóre při rozdílném písmenu.
    - Hodnota indel (gap), určující ve výpočtu skóre při vložení mezery (přidání nebo odstranění písmene řetězce)


### Výstup

- Zparsovaná vstupní sekvence a délka běhu zvoleného algoritmu.  
- Množina databázových sekvencí (omezená threshold ze vstupu) podobných vstupní sekvenci setříděných podle podobnosti (vyhovující minimálnímu skóre ze vstupu). 
- Navíc jsou vizualizovány nukleotidy, na kterých se vstup shoduje s DNA (zarovnání). 
- U každé databázové sekvence je konkrétně poznamenaná hodnota podobnosti - skóre.

## Způsob řešení

V řešení byly použity dva algoritmy: 
- **Needleman-Wunsch algoritmus** (globální zarovnání)
- **Smith-Waterman algoritmus** (lokální zarovnání)

Jak lokální, tak globální zarovnání jsou založeny na dynamickém programování s $ O(n^2) $ složitostí. Oba vycházejí z algoritmu pro minimální editační vzdálenost (tzv. Levensteinova vzdálenost), který se zabývá tím, jak z jednoho řetězce vyrobit ten druhý. 

Tyto algoritmy jsou uváděny často v souvislosti s proteinovými sekvencemi, ale jsou takřka beze změny aplikovatelné i na oblast vyhledávání v databázích nukleotidových sekvencí jako se to děje i v tomto projektu.

### Postup

Pokud nebude uvedeno jinak, tak je postup shodný pro oba zmíněné algoritmy:

1. Nejdříve se vytváří matice skóre, která je veliká 4 x 4 a v řádcích a sloupcích obsahuje abecedu - pro nukleotidy to je $ {A, C, G, T} $. Na diagonále obsahuje hodnotu match = shody a všude jinde hodnotu mismatch = neshody. 
2. Vytvoří se matice podobnosti (similarity matrix) a pro zpětný chod (traceback matrix). 
    - Inicializace matice podobnosti:
        - Pro Needleman-Wunsch algoritmus se první řádek a sloupec inicializují kumulativním přičítáním penalizace za mezeru.
        - Pro Smith-Waterman algoritmus se matice inicializuje nulovými hodnotami, protože algoritmus provádí lokální zarovnání a pracuje tak pouze s kladným skóre.
    - Inicializace zpětného chodu:
        - = Zpětný chod slouží k rekonstrukci optimálního zarovnání. 
        - Pro každý prvek matice se ukládá směr, kterým bylo dosaženo jeho hodnoty 
            - shoda/neshoda = DIAGONAL
            - vložení mezery=insert = UP
            - vynechání=delete = LEFT.
4. Dynamické programování = vyplňování matic:
    - Procházíme matici podobnosti a vyplňujeme každou buňku na základě následujícího pravidla:
        - Needleman-Wunsch: Hodnota v buňce je maximem ze tří možných hodnot:
            - Hodnota z diagonální buňky (shoda/neshoda) + skóre pro match nebo mismatch.
            - Hodnota z levé buňky (vložená mezera) + gap penalty.
            - Hodnota z horní buňky (vložená mezera) + gap penalty.
        - Smith-Waterman: Podobný postup, ale skóre nesmí být záporné. Pokud je výsledek záporný, nastavíme buňku na 0.
5. Zpětný chod (traceback):
    - Needleman-Wunsch:
        - Zpětný chod začíná v pravém dolním rohu matice (zde je největší zaznamenané skóre) a pokračuje směrem k levému hornímu rohu.
        - Rekonstruujeme zarovnání tím, že sledujeme směr zadaný v traceback matici.
    - Smith-Waterman:
        - Zpětný chod začíná v buňce s nejvyšším skóre (vyhovující zadanému vstupu) a pokračuje, dokud nenarazíme na buňku s hodnotou 0. 

### Rozdíly

V tabulce ještě uvádím klíčové rozdíly obou algoritmů:

| | Needleman-Wunsch | Smith-Waterman |
| - |-------------|------------------|
| Inicializace prvního řádku a sloupce matice podobnosti | rovno kumulativnímu přičítání penalizace za mezeru | rovno 0 |
| hodnoty matice podobnosti | mohou být i záporné | vždy nezáporné |
| hodnota nejvyššího skóre | vždy v pravém dolním rohu | kdekoliv v matici podobnosti |
| konec zpětného chodu | v levém horním rohu | při nalezení hodnoty 0 |


## Implementace

### Programovací jazyky

**Frontend** je napsán ve frameworku `Next.js`, který je postaven na `React`u. Konkrétně se v projektu používá `TypeScript`. Next.js se často používá pro fullstack aplikace, zde je použit jenom pro frontend. Vzhledem k jednoduchosti aplikace se nepoužívá App Router, což znamená, že je výrazně zjendodušená složková struktura projektu. Tento framework byl vybrán vzhledem k autorčině zkušenosti s ním v rámci bakalářské práce a soukromých projektech.\
Pro některé komponenty je na frontendu použit `bootstrap 5`. Dále se používá knihovna `react-hot-toast` pro zobrazování toast zpráv.\
Pro více informací si můžete přečíst [README.md pro frontend](/frontend/dna/README.md).

Pro **backend** byl zvolen `Spring Boot` framework a je tedy napsaný v `Javě`. Pro sestavení programu je použit nástroj `gradle`. Pro zjednodušení implementace byla použita knihovna `lombok`, která se stará například o automatické generování getterů a setterů. Framework byl zvolen znovu kvůli předchozí zkušenosti. \
Pro více informací si můžete přečíst [README.md pro backend](/backend/dna/README.md).

### Stavba aplikace

V následujícím stromu jsou uvedeny nejstěžejnější části aplikace:
```tree
/
├── frontend/dna/
│   ├── components/             # Všechny komponenty
│   ├── pages/                  # Hlavní stránka aplikace 
|   |   ├── _app.tsx            # Vstupní bod aplikace
|   |   ├── _document.tsx       # Specifikace stránky
|   |   ├── index.tsx           # Samotná hlavní stránka
|   ├── public/                 # Veřejné soubory 
│   |   ├── favicon.svg         # Favicon (ikona stránky)
|   ├── styles/                 # CSS moduly nebo globální styly
│   |   ├── *.module.css        # CSS moduly
│   |   ├── globals.css         # Globální styly
|   ├── types/                  # Použité typy
├── backend/dna/src/main
│   ├── java/  
|   │   ├── controller/         # Obsluha endpointů
|   │   ├── model/              # Použité třídy
|   │   ├── service/            # Pomocné třídy s vlastní implementací daného výpočtu 
|   │   ├── DnaApplication.java # Vstupní bod aplikace
│   ├── resources/              # Použité data
|   │   ├── data/               # Databáze .ffn souborů
```

### Algoritmy

Oproti popsanému způsobu řešení se implementace algoritmů lehce liší:
1. Matice skóre byla přeskočena, vzhledem k tomu, že nebyl dodán požadavek na preference některých písmen z abecedy nad jinými a místo toho se používají proměnné match a mismatch.
2. Oba algoritmy jsou schopny vrátit všechny možnosti tracebacku, v implementaci, se vrací pouze jedna. K tomuto bylo přistoupeno po konzultaci na cvičení společně ke skutečnosti velkého množství dat. 
3. Byl přidán ještě jeden krok na konci obou algoritmů a to je výpočet mismatch indexů, tedy těch, kde se písmena na i-té pozici liší a není ani na jedné mezera. Ty se používají na FE pro lepší zobrazení rozdílů řětezců. Tato část je však $ O(n) $ a neměla by tedy ovlivnit celkovou asymptotickou složitost. 

### Funkcionality navíc

1. Aplikace je responzivní a zobrazuje se správně i na mobilních zařízeních.
2. Dovoluje náhled na zvolenou datovou sadu v podobě modalu.
3. Kontroluje vyplněné hodnoty ve formuláři.
4. Dovoluje si stáhnout výsledky kalkulace v podobě json.

## Příklad výstupu

### Aplikace v prohlížeči

![](/output/global_pc.png)

### Aplikace na telefonu

![](/output/global_mobile.png)

## Experimentální sekce

### Test reálné časové složitosti algoritmů

**Cíl**: Ověřit, jak se v praxi mění doba běhu Needleman-Wunsch  a Smith-Waterman algoritmů při růstu velikosti databáze a délky sekvencí.

**Postup**:
1. Dataset:
    - Zvolíme jeden z nejdelších datasetů - `Acetobacter_pasteurianus_386B_uid214045_HF677570.ffn`. Tento dataset má přibližně 40000 řádků a obsahuje 2596 sekvencí. Průměrně je každá sekvence přilbižně dlouhá 1009 znaků ($ (40000 - 2596) * 70 / 2596 $, kde 70 je délka plného řádku znaků). Důležitá poznámka je, že tento dataset nemá rovnoměrně dlouhé sekvence, což může způsobovat jisté výkyvy v grafu.
2. Parametry:
    - Proměnnou bude počet sekvencí z dané datové sady. Postupně budeme volit 300, 600, 900, 1200, 1500, 1800, 2100, 2400.
    - Počet prvních písmen z každé sekvence nastavíme na číslo nižší než spočítaný průměr, například na 
        - 500 znaků pro globální metodu 
        - 200 znaků pro lokální metodu
        - A to z toho důvodu abychom měli jistotu, že při stejně velké zadané sekvenci budou oba algorimy produkovat rozumné výsledky.
    - Budeme chtít vracet nadhodnocený počet sousedů, aby hledal skutečně všechny. Nastavíme na hodnotu 100000, aby nebyl výrazně omezen ani jeden z výsledků obou algoritmů. 
    - Skóre naopak podhodnotíme na 0, aby bylo vraceno, co nejvíce relativně rozumných řešení.
    - Match/mismatch/indel nastavíme na klasických 1/-1/-2  
    - Vstupní řetězec budeme generovat a jeho velikost bude stejná jako počet prvních písmen. 
3. Metodika:
    - Pro každý nastavený počet sekvencí datové sady vygenerujeme 10 vstupních řetězců, tyto doby běhů zprůměrujeme.
4. Graf 
    - Na ose x budeme mít velikost databáze a na ose y průměrnou dobu běhu.

**Použité knihovny**:
- Pro postupné volání BE je použit bash script využívající curl. Skript obsahuje generování řetězců.
- Výsledky jsou ve formátu .csv. Každý výsledek je pak s pomocí R převeden na graf.

**Výstup**:

| Metoda         | Graf                          |
|----------------|----------------------------------|
| Globální metoda | ![](/experiment/timeComplexity/output/global.png) |
| Lokální metoda | ![](/experiment/timeComplexity/output/local.png) |

Z obou grafů je zcela zřelená spíše linární závislost. Zelená čára v obou grafech ukazuje $ x = y $. Doba běhu algoritmu roste s velikostí datasetu. Očekávaná kvadratická závislost však není z grafů patrná. To by mohlo znamenat, že testovaná databáze není dostatečně velká, aby se skutečně projevila kvadratická závislost.

### Porovnání výsledků lokálního a globálního zarovnání

**Cíl**: Analyzovat rozdíly ve skóre a zarovnání získaných při použití lokální a globální podobnosti.

**Postup**:
1. Zvolíme zkoumanou databázi. 
    - dataset: `Acetobacter_pasteurianus_386B_uid214045_HF677570.ffn`
    - pouze první sekvence
    - jenom první dva řádky z ní, 140 znaků
2. Nastavíme další parametry
    - počet sousedů nadhodnotíme na 40000
    - minimální skóre nastavíme na 0
    - Match/mismatch/indel nastavíme na klasických 1/-1/-2
3. Proměnná vstupní sekvence
    - Upravíme naši sekevenci z datasetu, aby podobnost činila postupně 100%, 90% až 10%. Úpravy znamenají smazání písmene, jeho přidání nebo výměna.
4. Oba algoritmy porovnáme při stejném popsaném nastavení v tabulce se sledovanými hodnotami:
    - skóre zarovnání
    - průměrná velikost vstupní a výstupní sekvence
    - počet výsledků

**Použité knihovny**:
- Pro postupné volání BE je použit bash script využívající curl. Ve skriptu se postupně upravuje inicializační řetězec podle dané procentuální podobnosti. 
- Výsledky se vypisují do [markdown souboru](/experiment/diffInResults/output/table.md), který je ve výstupu překopírovaný.

**Výstup**:

| Úroveň podobnosti | Zkoumaná hodnota | Globální zarovnání | Lokální zarovnání |
| -- | -- | -- | -- |
| 10 | nejvyšší/nejnižší dosažené skóre | 0/0 | 6/0 |
| | průměrná velikost vstupní/výstupní sekvence | 21.000/21.000 | 12.000/12.000 |
| | počet výsledků | 1 | 380 |
| 20 | nejvyšší/nejnižší dosažené skóre | N/A/N/A | 5/0 |
| | průměrná velikost vstupní/výstupní sekvence | 0/0 | 5.000/5.000 |
| | počet výsledků | 0 | 440 |
| 30 | nejvyšší/nejnižší dosažené skóre | 1/1 | 4/0 |
| | průměrná velikost vstupní/výstupní sekvence | 21.000/21.000 | 4.000/4.000 |
| | počet výsledků | 1 | 360 |
| 40 | nejvyšší/nejnižší dosažené skóre | 1/1 | 6/0 |
| | průměrná velikost vstupní/výstupní sekvence | 21.000/21.000 | 9.000/9.000 |
| | počet výsledků | 1 | 360 |
| 50 | nejvyšší/nejnižší dosažené skóre | 8/8 | 12/0 |
| | průměrná velikost vstupní/výstupní sekvence | 23.000/23.000 | 21.000/21.000 |
| | počet výsledků | 1 | 420 |
| 60 | nejvyšší/nejnižší dosažené skóre | 10/10 | 10/0 |
| | průměrná velikost vstupní/výstupní sekvence | 22.000/22.000 | 22.000/22.000 |
| | počet výsledků | 1 | 440 |
| 70 | nejvyšší/nejnižší dosažené skóre | 7/7 | 8/0 |
| | průměrná velikost vstupní/výstupní sekvence | 20.000/20.000 | 19.000/19.000 |
| | počet výsledků | 1 | 380 |
| 80 | nejvyšší/nejnižší dosažené skóre | 12/12 | 14/0 |
| | průměrná velikost vstupní/výstupní sekvence | 23.000/23.000 | 22.000/22.000 |
| | počet výsledků | 1 | 460 |
| 90 | nejvyšší/nejnižší dosažené skóre | 15/15 | 17/0 |
| | průměrná velikost vstupní/výstupní sekvence | 20.000/20.000 | 19.000/19.000 |
| | počet výsledků | 1 | 380 |
| 100 | nejvyšší/nejnižší dosažené skóre | 20/20 | 20/0 |
| | průměrná velikost vstupní/výstupní sekvence | 20.000/20.000 | 20.000/20.000 |
| | počet výsledků | 1 | 400 |

Z tabulky lze vypozorovat následující:
- Lokální zarovnání vrací kratší sekvence, ale za to s nejvyšší skóre je typicky vyšší než to u globálního.
- U lokálního zarovnání je vráceno mnohem více výsledku.
- Kromě toho je u lokálního zarovnání vrací proměnlivou průměrnou velikost sekvencí. Což by z definice mělo být zřetelné tím, že se zaměřuje na nalezení nejlepšího segmentu shody, místo toho, aby zohledňoval celou délku sekvence.

Z toho plynou tyto závěry:
- Lokální zarovnání je efektivní, pokud je cílem najít nejlepší možné zarovnání mezi segmenty sekvencí, i když to může znamenat kratší výstupní sekvence. 
- Globální zarovnání poskytuje širší a méně variabilní zarovnání celých sekvencí a obvykle vede k nižšímu počtu výsledků a delším výstupním sekvencím, ale s nižšími skóre, protože zahrnuje celý rozsah sekvence.

## Diskuze
Oba algoritmy mohly být ještě zrychleny, kdyby se mismatch indexy počítaly rovnou při tracebacku, na druhou stranu současná implementace zvyšuje čitelnost. 

Dále pak samotné psaní kódu v Javě ztěžovalo implementaci. Například tím, že Java nemá vstupně výstupní parametry pro funkce/metody. Kromě toho obecně platí, že napsané algoritmy v Javě zpravidla nebývají tak rychlé jako ty, co jsou napsány (optimálně) v C++. Kdybych se měla znovu zamýšlet v čem projekt napíši, volila bych spíše řešení Next.js jako fullstack aplikace, kde by backend používal AMQP frontu na získání C++ řešení algoritmů.  

Další věc, se kterou nejsem spokojená je, jakým způsobem se zarovnávají řádky s nukleotidy, kdy se pro určení velikosti řádku musí na komponentě `Alignemnt.tsx` odposlouchávat velikost okna. Domnívám se, že toto mohlo být řešeno elegantěji s čistým použitím css.

## Závěr
Výsledkem je responzivní webová aplikace dovolující uživateli definici vstupní DNA sekvence k zarovnání, zvolení metody, definici datové sady a specifikaci proměnných výpočtu. Implementace metod pro globální a lokální zarovnání vrací pro zadaný uživatelský vstup výsledek, který je přehledně zobrazen, včetně zarovnání nukleotidů. 