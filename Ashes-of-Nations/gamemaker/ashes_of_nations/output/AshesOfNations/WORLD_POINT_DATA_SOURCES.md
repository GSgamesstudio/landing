# Источники данных узлов

Файл `map_world_point_details.json` содержит данные каждого узла войны. Текущий игровой стартовый срез — **1 января 2026 года**. Если год источника отличается от даты сценария, это явно указано в поле узла и в таблице ниже.

| Поле | Источник | На какую дату/период нужны данные | Ограничения |
|---|---|---|---|
| `population` | GHSL GHS-POP R2023A, глобальная сетка 1 км, эпоха 2025; сумма ячеек сетки в зоне влияния узла | Оценка/краткосрочная проекция на 2025 год — ближайший доступный глобальный слой к старту сценария 2026-01-01 | Модельная оценка жителей, не число из переписи каждого пикселя и не точный итог на 2026 год. Зоны узлов определены игровым растром карты. |
| `largestSettlement` | Natural Earth 1:10m Populated Places, поля `NAME_RU`, `NAME`, `POP_MAX`; дополнение — GeoNames `cities1000.txt` и `cities5000.txt` | Лучшее доступное значение источника; переписные годы в GeoNames часто не указаны, Natural Earth хранит `POP_YEAR` | GeoNames охватывает места от 1 000 жителей; поселения меньше этого порога могут отсутствовать. Для GeoNames сначала ищется русское имя среди альтернативных имён; если его нет, используется исходное имя. |
| `owner` | Natural Earth Admin-1 / Admin-0, проекция текущей карты | Игровой срез 2026-01-01 | Для спорных территорий это владелец, принятый в игровой карте; это не утверждение о международном признании. |
| `claims` | Natural Earth Admin-0 Disputed Areas, поле `NOTE_BRK` и геометрия | Версия слоя Natural Earth в репозитории (слой опубликован для современной карты; игровое применение — 2026-01-01) | Отражает только задокументированные в этом слое претензии; отсутствие записи не означает отсутствие претензий. |
| `historicalSovereignty` | CShapes 2.0, геометрии и даты `start`/`end`; учитывается `owner` суверенного государства | Интервалы 1886-01-01—2019-12-31; отдельно — моментальный снимок владельца игровой карты на 2026-01-01 | Интервалы со статусом `occupied` исключены. CShapes не покрывает глобально годы до 1886 и не даёт здесь непрерывную хронологию за 2020—2025; моментальный снимок 2026 года не означает, что владелец контролировал точку весь период с 2020 года. Источник не доказывает бесспорность суверенитета. |
| `ethnicMajority` | Единого сопоставимого глобального набора этнической доли населения на уровне таких малых зон нет | Нужна перепись/официальная оценка соответствующей страны и ближайшего к сценарию года | Значение заполняется только при наличии источника, подтверждающего долю строго выше 45%. Неизвестное значение остаётся `null`, а не угадывается по стране или языку. |

## Источники и лицензии

- GHSL: [GHS-POP R2023](https://human-settlement.emergency.copernicus.eu/ghs_pop2023.php), [официальная загрузка](https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_POP_GLOBE_R2023A/). Используется E2025, 1 км, World Mollweide. Данные Европейской комиссии, CC BY 4.0 / повторное использование с указанием источника.
- Natural Earth: [Admin-1](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/), [Populated Places](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/), [Disputed Areas](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-details/). Public domain. Локальные исходники: `data/ne_10m_admin_1_states_provinces.geojson`, `data/ne_10m_populated_places.geojson`, `data/ne_10m_admin_0_disputed_areas.geojson`.
- GeoNames: [ежедневные выгрузки](https://www.geonames.org/export/), CC BY 4.0. Использованный cities1000 extract загружен 2026-11-20; локальные источники `data/cities1000.txt` и `data/geonames-cities5000/cities5000.txt`. Население и дата изменения берутся из исходной выгрузки, год переписи часто не указан.
- GeoNames: [ежедневные выгрузки](https://www.geonames.org/export/), CC BY 4.0. Использованный cities1000 extract загружен 2026-11-20; локальные источники `data/cities1000.txt` и `data/geonames-cities5000/cities5000.txt`. Население и дата изменения берутся из исходной выгрузки, год переписи часто не указан.
- GeoNames: [ежедневные выгрузки](https://www.geonames.org/export/), CC BY 4.0. Локальные источники `data/geonames-cities1000/cities1000.txt` и `data/geonames-cities5000/cities5000.txt`; население и дата изменения берутся из исходной выгрузки, год переписи часто не указан.
- CShapes: [описание и загрузка CShapes 2.0](https://icr.ethz.ch/data/cshapes/), [каталог библиотеки Конгресса](https://www.loc.gov/item/2023592015/). Локальный файл: `data/cshapes_2_gw.topojson`; всемирные исторические границы и зависимости с 1886 года по 2019 год.

## Обработка

`population` агрегируется по центрам ячеек GHSL, отнесённых к ближайшему узлу на суше; при этом суммируются значения населения исходной сетки. Исторические интервалы отбираются пересечением центра узла с историческими полигонами CShapes. Для исторического владельца берётся поле `owner` соответствующей исторической единицы. Геометрии со статусом `occupied` намеренно не считаются историческим суверенным владением. Чтобы не дублировать сотни тысяч строк, запись точки хранит `historyRef` и `historyCount`; `historyRef` указывает на массив интервалов в верхнеуровневом `historyCatalog` того же JSON. Исторический элемент хранит `{country, from, to, status}`; снимок 2026 года хранит `{country, asOf, status}` и не задаёт выдуманный интервал.

Для проверки отдельной точки по ID из игры используй `node gamemaker/ashes_of_nations/tools/inspect-world-point.mjs <ID>`. Команда раскрывает `historyRef` в полный список исторических интервалов.

Поля `dataYear`, `populationSource`, `settlementSource`, `ownerAsOf`, `claimsSource`, `historyCoverage`, `ethnicMajorityStatus` и `ethnicMajoritySource` позволяют проверять каждое значение отдельно.

## ВВП точек

| Поле | Источник | Период данных | Метод и ограничения |
|---|---|---|---|
| `gdpEstimateUSD` | Общий ВВП страны World Bank WDI `NY.GDP.MKTP.CD` распределён по доле населения точки в населении страны `SP.POP.TOTL` | ВВП страны и население страны за 2024 год; население узла — модельная сетка 2025 года; владелец территории берётся из игрового среза 2026-01-01 | Расчётная доля общего ВВП страны: ВВП страны × (население узла / население страны). Это не замер выпуска конкретного города/ячейки и не отражает разницу производительности между регионами одной страны. Для небольших зависимых территорий без отдельной статистики применён средний показатель указанной страны-прокси (поле `gdpProxyCountryCode`, метод `parent_economy_gdp_proxy_allocated_by_point_population_share`). Если у Всемирного банка нет значений ни для страны, ни для указанной прокси-страны, поле `gdpEstimateUSD` равно `null`. Значения выражены в текущих долларах США, не PPP. |

Исходные ответы API Всемирного банка сохранены в `worldbank_gdp_2024.json` и `worldbank_population_2024.json` (снимок API обновлён 2026-11-11). Скрипт `../tools/build-world-point-details.mjs` использует ISO3-код страны из `map_world_admin.json`, рассчитывает сумму для каждой точки и записывает её в бинарный runtime-файл. Для каждой точки сохранены `gdpYear`, `gdpCountryTotalUSD`, `gdpCountryPopulation`, `gdpEstimateUSD`, `gdpSource` и `gdpMethod`.

- Индикатор World Bank WDI: [GDP (current US$), NY.GDP.MKTP.CD](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) и [Population, total, SP.POP.TOTL](https://data.worldbank.org/indicator/SP.POP.TOTL).
- Снимки API за 2024 год: [общий ВВП страны](https://api.worldbank.org/v2/country/all/indicator/NY.GDP.MKTP.CD?date=2024&format=json&per_page=400) и [население страны](https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?date=2024&format=json&per_page=400). Данные Всемирного банка лицензируются по CC BY 4.0.

## Численность действующих вооружённых сил

В верхней панели и карточке страны показана численность действующего военного персонала по индикатору Всемирного банка `MS.MIL.TOTL.P1`. Последний доступный глобальный год в этом ряду — **2020**. По методологии World Bank/IISS учитываются действующие военнослужащие и некоторые военизированные формирования; резервисты не входят. Для стран без значения интерфейс показывает «нет данных». Снимок API хранится в `worldbank_military_2020.json`, компактный каталог для игры — `country_military_2020.json`.

- [World Bank: Armed forces personnel, total](https://data.worldbank.org/indicator/MS.MIL.TOTL.P1).
- [Методология World Bank / IISS](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/MS.MIL.TOTL.P1).
- [Снимок API за 2020 год](https://api.worldbank.org/v2/country/all/indicator/MS.MIL.TOTL.P1?date=2020&format=json&per_page=400).
