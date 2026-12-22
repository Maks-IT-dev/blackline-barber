# Стокові фото для демо-проєкту BLACKLINE

Це **кандидати**, знайдені пошуком за назвами. Я не міг завантажити чи побачити самі зображення
(мережа середовища блокує Unsplash/Pexels), тому перегляньте кожне фото очима й оберіть ті, що пасують до темного преміального стилю.
Ліцензія Unsplash дозволяє безкоштовне використання, зокрема комерційне, без обов'язкової атрибуції (подяка автору бажана).
Фото з позначкою «Unsplash+» (Getty Images) платні, їх не беріть.

**Автоматично:** на комп'ютері з інтернетом запустіть `pip install pillow && python3 images/download_photos.py`: скрипт скачає фото з підтвердженою ліцензією (hero, about-2, services, gallery-1, gallery-4) і одразу підготує їх. Для трьох фото з позначкою «перевірте ліцензію» (about-1, gallery-2, gallery-3) відкрийте сторінку, перевірте, що там Unsplash License, і додайте прапорець `--include-unverified`.

**Вручну:** скачайте оригінал → покладіть у `images/_originals/` під іменем слота → `python3 images/prepare_images.py`.

Скрипт `download_photos.py` не запускався з реальною мережею (середовище, де я працював, блокує Unsplash). Логіку перевірено на імітованих відповідях.

| Слот | Кандидат | Автор | Ліцензія на сторінці |
|---|---|---|---|
| `hero` | https://unsplash.com/photos/a-barber-shop-with-a-chair-and-a-mirror-BBGyxhtPpC0 | Redd Francisco | Unsplash License (підтверджено на сторінці) |
| `about-1` | https://unsplash.com/photos/a-barber-shop-with-a-brick-wall-and-wooden-floors-k6RsU8om2UE | František Čaník | «Download free», перевірте ліцензію |
| `about-2` | https://unsplash.com/photos/black-and-silver-barber-chair-dU6eE_j2My8 | Joshua Lawrence | Unsplash License (підтверджено) |
| `services` | https://unsplash.com/photos/P0llk_dL7DE | Hair Spies | Unsplash License (підтверджено) |
| `gallery-1` | https://unsplash.com/photos/a-man-getting-his-hair-cut-by-a-hair-stylist-PDDvMlScofU | Redd Francisco | Unsplash License (підтверджено) |
| `gallery-2` | https://unsplash.com/photos/a-man-getting-his-hair-cut-by-a-barber-ydd_DCROCTA | Hair Spies | «Download free», перевірте ліцензію |
| `gallery-3` | https://unsplash.com/photos/grayscale-photo-of-barber-trimming-mans-beard-I2qtMgu8IJA | Adam Sherez | «Download free», перевірте ліцензію |
| `gallery-4` | https://unsplash.com/photos/a-black-and-white-striped-chair-in-front-of-a-mirror-Xw1NnubpdPY | — | Unsplash License (підтверджено) |

## Слоти без готових кандидатів
`gallery-5`, `gallery-6`, `gallery-7`, `master-1` … `master-4`. Шукайте тут:
- https://unsplash.com/s/photos/barbers
- https://unsplash.com/s/photos/barber-chair
- https://unsplash.com/s/photos/trimming-a-beard
- Pexels (ліцензія Pexels дозволяє безкоштовне використання): https://pexels.com/photo/1813272 і суміжні фото барбершопів

Для карток майстрів беріть фото барбера за роботою (крупний план рук, силует), а не «портрет з іменем».
На стокових фото зображені реальні люди, тому на сайті лишайте позначку «Демо-проєкт, імена вигадані».

## Що зробити після додавання фото
1. Змініть `alt` у `index.html` на точний опис вибраного фото.
2. Якщо хочете подякувати авторам, додайте у футер рядок «Фото: Unsplash» і імена авторів із таблиці.
