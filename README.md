# House v2 · Дом 62-47AFL

**[Открыть дом](https://jhoncool.github.io/view/)** · [Румтур](https://jhoncool.github.io/view/#tour) · [Чертежи](https://jhoncool.github.io/view/#sheets) · [Материалы](https://jhoncool.github.io/view/#ledger)

На первом экране можно повернуть дом, выбрать этаж, мансарду или фундамент. Нажмите на пол комнаты, чтобы увидеть площадь, или на окно, чтобы сверить размеры проёма и блока. В карточках есть ссылки на листы. При возврате сохраняются ракурс и выбор.

В разделе [«Строительство»](https://jhoncool.github.io/view/#work) доступны рабочие виды, измерения и исходные записи. [План Фм 1](https://jhoncool.github.io/view/#stage/foundation?view=plan) · [Кладка](https://jhoncool.github.io/view/#stage/masonry) · [Перекрытие](https://jhoncool.github.io/view/#stage/slab) · [Каркас кровли](https://jhoncool.github.io/view/#stage/roof) · [Ендова над входом](https://jhoncool.github.io/view/#entry-valley)

## Чертежи и материалы

В комплекте 48 листов, по одному на каждую позицию. Для 23 листов с исправлениями можно открыть также исходную оцифровку. Все сканы доступны в каталоге. Для печати выберите А3, альбомную ориентацию и масштаб 100 %.

[Комплект А3](https://jhoncool.github.io/view/data/house/print-sheets/62-47AFL-A3.pdf) · [Три листа Фм 1](https://jhoncool.github.io/view/foundation-plan-A3.pdf) · [Ведомость CSV](https://jhoncool.github.io/view/materials.csv)

## Публикация

Здесь находится готовый сайт House v2. [GitHub Pages](https://github.com/jhoncool/view/settings/pages) публикует корень ветки `main`. Файл `.nojekyll` отключает Jekyll. [Состояние публикации](https://github.com/jhoncool/view/actions).

Сайт и репозиторий публичны. Директива `noindex, nofollow, noimageindex` в HTML просит поисковых роботов исключить страницу и изображения из индекса. Доступ к HTML открыт, чтобы роботы могли прочитать директиву.

### Обновление из проекта house

Исходный проект и эта рабочая копия должны находиться рядом. Выполните из корня `house` с подготовленным окружением Python 3.12 и Node.js. Для экспорта во временный каталог передайте скрипту параметр `--out-dir`.

```bash
npm ci
npm run check
"${HOUSE_PY:-python3}" ../view/scripts/update-viewer.py
```

Скрипт пересобирает сайт, сверяет SHA-256 и обновляет файлы в `view`. Состав текущей сборки записан в [манифесте](viewer-manifest.json). Скрипты и инструкции репозитория в него не входят. Сначала обновляется `house/main`, затем `view/main`. После деплоя выполните из `house` проверку с хешем опубликованного коммита.

```bash
npm run test:pages -- "https://jhoncool.github.io/view/?v=$(git -C ../view rev-parse HEAD)" ../view
```
