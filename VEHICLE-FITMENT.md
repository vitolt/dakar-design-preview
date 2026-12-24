# Справочник автомобилей: итог

Дата фиксации результата: 2026-12-24.

[Открыть справочник на GitHub Pages](https://vitolt.github.io/dakar-design-preview/vehicle-fitment-catalog.html)

## Состав

- 174 марки и 6 264 пары марка/модель;
- 10 093 записи по исполнениям и годам 1940–2027;
- 9 883 записи с заводскими OE-размерами и 210 с неизвестным диаметром;
- 106 записей по 9 российским маркам и 9 987 по 165 иностранным маркам;
- 214 русских вариантов для всех марок;
- 7 446 русских вариантов для всех моделей и исполнений.

Поиск работает на русском и исходном языке по марке, модели и OE-параметрам. Поддерживаются сочетания марки и модели, регистр, `ё`/`е`, дефисы и повторные пробелы. Русские названия отображаются рядом с исходными. Для распространённых моделей заданы точные названия, для остальных используется поисковая транслитерация.

Поля «Марка» и «Модель» принимают свободный русский или английский ввод и показывают двуязычные подсказки с ранжированием по близости совпадения. В каталоге можно фильтровать записи частью названия. В пользовательских концептах `мазда`/`Mazda` выбирает Mazda, а `камри`/`Camry` после Toyota — Toyota Camry. Неизвестный текст сохраняется и получает сообщение об ошибке.

## Файлы

| Данные | CSV | JSON / JS |
|---|---|---|
| Автомобили и OE | [vehicle-fitment.csv](https://vitolt.github.io/dakar-design-preview/vehicle-fitment.csv) | [JSON](https://vitolt.github.io/dakar-design-preview/vehicle-fitment.json) · [JS](https://vitolt.github.io/dakar-design-preview/vehicle-fitment-data.js) |
| Марки | [vehicle-make-aliases.csv](https://vitolt.github.io/dakar-design-preview/vehicle-make-aliases.csv) | [JS](https://vitolt.github.io/dakar-design-preview/vehicle-make-aliases.js) |
| Модели | [vehicle-model-aliases.csv](https://vitolt.github.io/dakar-design-preview/vehicle-model-aliases.csv) | [JS](https://vitolt.github.io/dakar-design-preview/vehicle-model-aliases.js) |

Все записи автомобилей содержат 19 полей, включая марку, модель, годы, OE-строку, диаметры, PCD, ЦО и ссылку на источник. Диаметры обозначены как заводские OE и не являются исчерпывающим перечнем разрешённых замен.

## Публикация

| Работа | Pull Request | Commit в `main` |
|---|---|---|
| Каталог автомобилей и OE-данные | [#7](https://github.com/vitolt/dakar-design-preview/pull/7) | `acf3464faa88f81430fc3fce62013a2235f7fd6f` |
| Русские названия марок | [#8](https://github.com/vitolt/dakar-design-preview/pull/8) | `b1a3fe510b3fe89a19090586239e49141c129ef1` |
| Русские и исходные названия моделей | [#9](https://github.com/vitolt/dakar-design-preview/pull/9) | `5590f089992f9912f294267f0bd9a5881c7476c9` |
| Свободный двуязычный ввод марок и моделей | [#11](https://github.com/vitolt/dakar-design-preview/pull/11) | `7245d701da6b88c600897c8e472fcb86e35948dc` |

## Проверка

- Ruff, форматирование 71 файла, mypy и 287 тестов успешно;
- отдельные поля марки и модели проверены с русским и английским ручным вводом на всех трёх страницах;
- неизвестный ввод сохраняется и показывает ошибку;
- компоновка проверена на 1440×900 и 393×852;
- `мазда` → 143 записи Mazda;
- `тойота камри` и `Toyota Camry` → одинаковые 9 записей;
- `королла` → 35 записей;
- `гольф` → 32 записи;
- HTML, CSV и JS совпадают с опубликованным `main` после нормализации LF/CRLF.

Источник OE-данных: [ANKUSI Wheel Fitment Dataset 2026.12.08](https://ankusiwheels.com/wheel-fitment-dataset/), лицензия [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
