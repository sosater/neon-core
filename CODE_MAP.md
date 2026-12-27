# NEON CORE — навигация по коду

Вход через [корневой index.html](index.html) → [public/index.html](public/index.html).
Все пути ниже относительно `public/`. Игровых JS-классов нет. Ищи функции и объекты по имени.

## От запуска до вылазки

| Участок | Файл | Точки входа и связи |
|---|---|---|
| Пиксельный вывод | `pixels.js` — `pixelStage` → `present` в `frame`, `renderRoom` и заставке. `wetNeon` используется в обоих районах, `paintQuay` в порту |
| Запуск | `room.js` | Запускает `startIntro` и планирует `frame` |
| Заставка | `intro.js` | `startIntro` использует `windowScene` из `window-scene.js`. Переход через `enterRoom` → `home` |
| Квартира | `room.js` | `home` → `renderRoom`. Объекты — `sites`, `near`, `interact`. Стройка — `build`. Действия — `advanceActivity` и `homePose` из `home-animation.js` |
| Меню | `ui/menus.js` | Общая панель `panel`, экраны `gear`, `workbench`, `shop`, `pausePanel`. Выбор района — `map` → `rideLift` |
| Лифт | `lift.js` | `rideLift` → `advanceLift` → `finishLift`. Виды — `drawLiftDoor`, `drawCabin`. Камера районов — `districtCamera` |
| Сессия | `index.html` | `frame` → `advanceLift` или `tick`. Вход — `start` → заполнение района → `initFight`. Добыча — `tick`, расчёт награды — `stop` |
| Районы | `street.js`, `districts/port.js` | Расстановка — `fillStreet` / `fillPort`. Отрисовка — `drawStreet` / `drawPort` → `drawCombat` |

## Управление и бой

| Задача | Где искать |
|---|---|
| Ввод и бег | `controls.js` — `endStick`, `toggleRun`, `updateStamina`. `combat.js` — `walkPlayer`, `blendSprint`. Столкновения — `index.html`, `move` → `blocked` |
| Стрельба и ИИ | `combat.js` — `fight` → `weaponStep`, `aimError`, `reloadWeapon`. Роли врагов — `squad.js`, `squad` и `nextSquad` |
| Попадание и смерть | `combat.js` — `advanceRound` → `ballistics.js` — `strike` → `fallEnemy`. Падение — `impact-animation.js`, `drawFallenSquad` |
| Рендер боя | В `combat.js` функция `drawCombat` использует `shadows.js` (`drawLit`), `walker.js` (`drawWalker`), `gun-animation.js` (`drawGun`), `squad.js` (`drawSquad`) и `ballistics.js` (`drawBallistics`) |
| Звук | `sound.js` — `sfx.update` → `soundtrack`. События — `sfx.weapon`, `sfx.elevator`, `sfx.intro` |
| Новые бойцы | `drawSquad` → `recruits.js` (`drawRecruit`, `poseRecruit`). Части тела — `recruit-atlas.js`, `recruitParts`. Позы падения кеширует `paintFall` |

## Настройки → потребители

- `config/visuals.js` — `pixelArt` → сетка экрана в `pixels.js`, подсветка в `shadows.js` и районах.
- `config/enemies.js` — `recruits` и `enemySlots` → `nextSquad` → `initFight`.
- `config/weapons.js` — `weaponCatalog` → `loadout` для `gear`, `arms` для боя, анимации и звука.
- `config/characters.js` — `heroes` → `gear`, `start`, `walkPlayer`, `drawWalker`.
- `config/movement.js` — `movement` → `blendSprint`, `updateStamina`, `renderRoom`. `actorScale` → `drawCombat`, `drawFallenSquad`, `drawLiftDoor`.
