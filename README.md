# Первая страница

Портрет Дианы на весь экран и пять фраз. Клик, пробел и стрелка вправо листают вперёд, стрелка влево назад. Кнопка «ГААААЗ» открывает `/test` с текстом «тестик скоро».

## Запуск

```bash
npm install
npm run dev
```

Сервер: http://localhost:5173/

## Как устроена страница

Страница собрана в DOM, в духе [landonorris.com](https://landonorris.com/): офф-вайт и тёмный оливковый, тонкие контурные линии, крупный гротеск за портретом, плечи уходят за нижний край. Бренд той страницы не повторяется.

Портрет — два слоя одного кадра. Сверху комбинезон Ferrari, снятый с реального фото гонщика и положенный на торс; лицо остаётся пикселями портрета. Курсор или палец стирает костюм и показывает то же фото без него. Ушёл курсор — костюм возвращается. Рядом второй слой, профиль, его проявляет след курсора. След рисует `CursorTrail` из пакета `shaders`.

3D только на второй фразе: один болид в форме SF-25 проезжает так, что нос касается слова «заданием», а буквы лежат поверх машины. Это не видеоролик и не прогулка по гаражу. Движение короткое, на шаге, и сразу встаёт на место, если в системе выключена анимация.

## Ассеты

Фото Дианы лежат в хранилище проекта и вырезаны в `public/cut/` без перерисовки лица:

- `diana-portrait.png` — главный портрет, смотрит в камеру
- `diana-suit.png` — тот же кадр, торс в комбинезоне
- `diana-close.png` — профиль, второй слой
- `diana-hat.png` — шляпа и собака
- `diana-night.png` — ночной кадр
- `diana-dress.png` — дополнительный кадр

Пилоты и машины — вырезанные кадры Wikimedia Commons, не сгенерированные лица:

| Файл | Источник |
| --- | --- |
| `max.png` | https://commons.wikimedia.org/wiki/File:2024-08-25_Motorsport,_Formel_1,_Gro%C3%9Fer_Preis_der_Niederlande_2024_STP_3973_by_Stepro_(medium_crop).jpg |
| `leclerc.png` и ткань костюма | https://commons.wikimedia.org/wiki/File:2024-08-25_Motorsport,_Formel_1,_Gro%C3%9Fer_Preis_der_Niederlande_2024_STP_3978_by_Stepro_(cropped2).jpg |
| `alonso.png` | https://commons.wikimedia.org/wiki/File:Alonso-68_(24710447098).jpg |
| `antonelli.png` | https://commons.wikimedia.org/wiki/File:Kimi_Antonelli_at_the_2025_US_Grand_Prix_in_Austin,_TX_(cropped).jpg |
| `ferrari-16.png` | https://commons.wikimedia.org/wiki/File:FIA_F1_Austria_2025_Nr._16_Leclerc.jpg |
| `mercedes.png` | https://commons.wikimedia.org/wiki/File:2025_Japan_GP_-_Mercedes_-_Kimi_Antonelli_-_FP2.jpg |
| `redbull.png` | https://commons.wikimedia.org/wiki/File:2025_Japan_GP_-_Red_Bull_-_Max_Verstappen_-_Race.jpg |

Ferrari на фото — машина Шарля Леклера, номер 16.

## 3D

Болид в `src/stage/Drive.tsx` — собственная низкополигональная форма SF-25 на React Three Fiber: красный кузов, жёлтое крыло, номер 16. Это не скан заводской машины и не чужая модель. Рядом на третьем шаге стоит реальный кадр Ferrari №16.
