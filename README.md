![Hogwarts focus timer: four round clocks, one for each house, with a lion, a badger, an eagle and a snake](banner.png)

# Hogwarts focus timer

A Pomodoro timer that runs in the browser. Pick Gryffindor, Hufflepuff, Ravenclaw or Slytherin and the whole page changes: colours, the animal that laps the clock, and the creature in the window.

## Features

- Focus, short break and long break sessions, with a long break after every four focus sessions
- Start, pause, reset, skip, and add five minutes
- A task list that counts the sessions spent on each task
- House points by day, week, month or year, with a date picker
- A daily goal with a streak, and ranks that unlock animal colours and window surprises
- Lake, rain and fire sounds, made in the browser
- Keeps the screen on during a session, where the browser allows it
- Adjustable lengths, automatic start, a bell and desktop notifications
- Shortcuts: Space starts or pauses, R resets, S skips

## Screenshots

|                                             Gryffindor                                             |                                                 Hufflepuff                                                  |
| :------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------: |
| ![Gryffindor: a lion laps the clock, with a dragon in the window](docs/screenshots/gryffindor.png) | ![Hufflepuff: a badger laps the clock, with snapping plants in the window](docs/screenshots/hufflepuff.png) |
|                                           **Ravenclaw**                                            |                                                **Slytherin**                                                |
|  ![Ravenclaw: an eagle laps the clock, with an owl in the window](docs/screenshots/ravenclaw.png)  |      ![Slytherin: a snake laps the clock, with a kraken in the window](docs/screenshots/slytherin.png)      |

It fits phones too:

|                                  Focus                                  |                                          Long break                                          |                               House points                               |
| :---------------------------------------------------------------------: | :------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------: |
| ![Slytherin focus session on a phone](docs/screenshots/phone-focus.png) | ![Ravenclaw long break on a phone, with a castle at night](docs/screenshots/phone-break.png) | ![A month of house points on a phone](docs/screenshots/phone-points.png) |

## Getting started

Download or clone the repository and open `index.html` in a browser. There is nothing to install or build. Keep the folder together, because the page loads its styles and scripts from `css/` and `js/`.

Your settings, tasks and points are saved in your browser only.

## How it is built

Plain HTML, CSS and JavaScript, with no framework and no libraries. The artwork is SVG drawn in code, and the sounds are generated with the Web Audio API. The only outside resource is Google Fonts.

```
index.html            page structure and the clock artwork
css/houses.css        colours of each house
css/style.css         layout, text, buttons and panels
css/animations.css    movement that needs no JavaScript
js/state.js           shared helpers and saved data
js/houses.js          names, messages, colours and rewards of each house
js/timer.js           focus sessions and breaks
js/animals.js         snake, lion, eagle and badger
js/scenes.js          kraken, dragon, owl and plants
js/animation.js       the animation loop
js/sounds.js          bell and background sounds
js/interface.js       clock, task list, messages and confetti
js/points.js          points by day, week, month and year
js/goal.js            daily goal and streak
js/ranks.js           ranks and rewards
js/tasks.js           adding tasks
js/wake-lock.js       keeps the screen on
js/sync.js            saves points when the page runs as a Claude artifact
js/main.js            connects the controls and starts the app
tests/                browser tests
```

The files in `js/` are plain scripts that share one scope and load in the order listed in `index.html`. They are not ES modules because browsers block modules when a page is opened straight from a folder.

## Development

You need [Node.js](https://nodejs.org) 22 or newer for the checks. The app itself does not use it.

```sh
npm install
npx playwright install chromium
npm test               # browser tests on desktop and phone sizes
npm run lint           # finds mistakes in the code
npm run format         # formats the code
```

GitHub runs the same checks on every push and pull request.

## Contributing

Ideas and fixes are welcome. Open an issue to talk about a larger change first. For a pull request, keep it to one topic, add or update a test when behaviour changes, and make sure the three checks above pass.

## Credits

This is an unofficial fan project. It is not connected to or endorsed by the owners of Harry Potter. The artwork is original. The fonts are Mystery Quest and Figtree, from Google Fonts.

## License

[MIT](LICENSE)
