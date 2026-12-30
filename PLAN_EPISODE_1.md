# Капустайн 3Д · Состав и иллюстрации первого эпизода

**[Миша Здоровяк Дискотека](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/35.jpg)** идёт через десять этажей крепости Кожина, один из них секретный. В походе Миша получил прозвище за музыку из колонки. Теперь Кожин забрал колонку, и Мише предстоит вернуть её к финальной дискотеке.

В первоначальном списке **Миша и ещё 22 участника**. Восемь играют противников, четырнадцать появляются в оформлении. Роли и эскизы ниже относятся к замыслу эпизода. [Карты и декорации](episode.js) · [Проверка прохождения](check.py) · [Проверка оружия и бонусов](tests/rules.js).

## Как выбран состав

Оценки взяты из [данных Chat_tree](https://github.com/rfzu/Chat_tree/blob/c8e572a/data.json) и рассчитаны по [правилам графа](https://github.com/rfzu/Chat_tree/blob/c8e572a/relations.mjs). Первое число показывает отношение участника к Мише, второе — Миши к нему. «Вместе» — число общих событий из восьми у Миши. Популярность — сколько из 65 остальных участников дают человеку положительную итоговую оценку.

При выборе противников учитывались популярность и общие истории с Мишей. Игровые роли вымышлены, поэтому даже друзья Миши могут охранять крепость Кожина.

## Противники

| Роль | Участник и арт | К Мише / от Миши | Вместе | Популярность | Почему здесь |
|---|---|---:|---:|---:|---|
| Рядовой охранник | [Воеслав](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/59.jpg) · [Таро 13](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/13.jpg) | +3 / +3 | 2 | 33 | Все охранники выглядят как Воеслав. Как и Миша, он боксёр. Перед атакой принимает боксёрскую стойку. |
| Быстрый монстр ближнего боя | [Алиса](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/58.png) | +1 / 0 | 1 | 8 | Вместе с Мишей участвовала в Великом готическом побоище. В крепости Алиса рывком сокращает дистанцию и атакует вблизи. |
| Пулемётчик | [СВД](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/17.jpg) · [Таро 5](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/05.jpg) | +2 / +3 | 4 | 24 | Ходил с Мишей в поход. В кинозале требует тишины, а сам стреляет очередями по три выстрела. |
| Офицер | [Рысь](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/16.jpg) | +1 / +1 | 1 | 15 | Встречался с Мишей на дне рождения Дмитрия Олеговича. Патрулирует коридоры на самокате и вызывает охрану свистком. |
| Бронированный тяжеловес | [ТЕХ](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/4.jpg) · [Таро 7](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/07.jpg) | +4 / +3 | 6 | 44 | Шесть общих событий. В походе вёл группу, теперь в тяжёлой броне держит узкий проход. Из нагрудного кармана торчит та самая карта. |
| Берсерк | [Игорь Шаповалов](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/18.jpg) · [Таро 21](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/21.jpg) | 0 / 0 | 6 | 48 | Шесть общих событий и общее увлечение боксом. Бросает скутер у двери и идёт на Мишу с кулаками. |
| Мини-босс | [Андрей Киселев](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/5.jpg) · [Таро 4](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/04.jpg) | 0 / +1 | 3 | 44 | Король готов встречает Мишу в тронном зале. Второй раунд Великого готического побоища решит, кто пройдёт к Кожину. |
| Финальный босс | [Дионис Кожин](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/10.jpg) · [Таро 0](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/00.jpg) | +2 / 0 | 5 | 23 | Пять общих событий и общая черта «Капуста». Кожин занял сцену и выключил музыку. Победа возвращает звук. |

## Портреты, гобелены и скульптуры

| Роль | Участник и арт | К Мише / от Миши | Вместе | Популярность | Почему здесь |
|---|---|---:|---:|---:|---|
| Парадный портрет | [Иконостас Теплицких](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/25.png) | −1 / −1 | 0 | 33 | Самый популярный участник с взаимным минусом. С портрета у проходной следит за Мишей. |
| Парадный портрет | [Вика Китай Город](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/2.png) · [Таро 11](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/11.jpg) | −1 / 0 | 2 | 30 | Хозяйка Трезвого кинопоказа. Над проектором висит её портрет с требованием соблюдать трезвость. |
| Парадный портрет | [Вика Гречанка](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/60.png) | +2 / +2 | 1 | 49 | Самая популярная участница графа. Её портрет открывает галерею «Неглубокой Могилы». |
| Парадный портрет | [Владислав Андреев Джиза](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/28.png) | +2 / +2 | 1 | 40 | Бокс и металл связывают его с Мишей. На портрете в спортзале — перчатки и фирменные усы. |
| Парадный портрет | [Гоша](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/19.jpg) · [Таро 6](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/06.jpg) | −1 / 0 | 4 | 11 | Четыре общих события, включая ремонт. В ремонтном цехе его портрет висит на одном гвозде. |
| Парадный портрет | [Дмитрий Олегович](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/26.jpg) | +2 / +2 | 2 | 35 | Миша был на его дне рождения. Под портретом в банкетном зале горят свечи. |
| Гобелен | [Налари](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/7.png) · [Таро 3](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/03.jpg) | +4 / +2 | 2 | 35 | Отдельная взаимная прибавка за «ядерную гниль». На ткани вышиты два сцепленных знака близнецов. |
| Гобелен | [Вэл](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/39.png) · [Таро 19](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/19.jpg) | +4 / +3 | 1 | 31 | Одна из самых сильных взаимных симпатий. Встречает Мишу у входа в кинозал. |
| Гобелен | [Ешка Мутаборова](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/24.jpg) · [Таро 2](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/02.jpg) | 0 / 0 | 2 | 42 | За совместный ремонт поставила Мише −1. В ремонтном цехе её гобелен подвешен на альпинистском тросе. |
| Гобелен | [Olga](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/12.png) · [Таро 15](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/15.jpg) | +2 / +2 | 3 | 34 | Три общих события. На кайме — шампур, именинный торт и киноплёнка. |
| Статуя | [Вася Шишкин Колос](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/8.png) · [Таро 8](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/08.jpg) | +5 / +5 | 4 | 36 | Единственная пара с Мишей с двумя пятёрками. Статуя Колоса с кочаном стоит перед ареной Кожина. |
| Статуя | [Слеер](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/57.png) · [Таро 12](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/12.jpg) | 0 / −1 | 0 | 10 | Организатор похода, который сам в него не пошёл. На постаменте стоят только ботинки и табличка «Слеер». |
| Секретный портрет | [Маша Шмель](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/62.png) | +1 / +1 | 0 | 25 | В графе она «Тульпа Миши». За зеркалом вместо отражения героя висит её портрет. |
| Секретный портрет | [Даня](https://github.com/rfzu/Chat_tree/blob/c8e572a/photos/34.jpg) · [Таро 1](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/tarot/01.jpg) | +1 / +1 | 1 | 36 | Миша отдельно дал ему +1 за Grim Party. За стеной у колонки спрятана афиша первой вечеринки с его портретом. |

## Материалы проекта с графом

Подсчёт по [проекту Chat_tree на момент отбора](https://github.com/rfzu/Chat_tree/tree/c8e572a).

| Материал | Доступно |
|---|---:|
| Участники графа | 66 |
| Фотографии | 58 |
| Иллюстрации Таро | 22 |
| Иллюстрации событий | 23 |

## Источники иллюстраций

В таблицах собраны фотографии всех 22 участников. Для 15 из них есть ссылки на [карты Таро](https://github.com/rfzu/Chat_tree/blob/c8e572a/tarot-model.mjs). В игре используются [портрет Кожина](kozhin.webp) и [обложка с Мишей и солдатом-капустой](cast.webp).

В основу фресок легли восемь событий Миши. Сцена похода встречается на нескольких этажах.

- [Жопохватские шашлыки](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/events/shashlik.png)
- [Великое готическое побоище](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/events/gothic-brawl.png)
- [Неглубокая Могила](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/events/shallow-grave.png)
- [Тьма](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/events/darkness.png)
- [Укуренный ремонт](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/events/stoned-repair.png)
- [ДР Дмитрия Олеговича](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/events/olegovich-bday.png)
- [СлеероПоход с Дискотекой](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/events/sleero-hike.png)
- [Трезвый Кинопоказ](https://github.com/rfzu/Chat_tree/blob/c8e572a/images/events/sober-movie-night-afterparty.png)
