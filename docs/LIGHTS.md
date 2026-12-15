# Lightbox behaviour (draft for the Arduino team)

Source: Figma storyboard ("UI" page, lightbox row). The game sends **one command per state change**; the controller runs the pattern itself.
In the wall preview (`index.html?view=wall`), every command is listed live in the right-hand panel with its timestamp.

## Lightboxes (IDs)

| Left (top → bottom) | Right (top → bottom) |
|---|---|
| `defyne` | `shaype` |
| `volyme` | `lyft` |
| `kysse` | `classyc` |
| `refyne` | `eyelight` |
| | `skinboosters` |

## Commands

| Command | Meaning |
|---|---|
| `ALL_OFF` | all off |
| `ALL_ON` | all on |
| `ONLY {id}` | only this lightbox on |
| `CHASE {order, intervalMs}` | one lightbox at a time, in `order`, looping |
| `FLASH_ALL {onMs}` | all on at once, off after `onMs` |
| `BLINK_ALL {times, onMs, offMs, then}` | all blink `times` times (off `offMs` → on `onMs`), then stay `on`/`off` |
| `PATTERN {sets, intervalMs}` | alternate between sets of lightboxes, looping |

Any new command cancels the previous pattern.

## When they are sent

| Game state | Command | Figma note |
|---|---|---|
| Screensaver | `CHASE` order defyne → volyme → kysse → refyne → skinboosters → eyelight → classyc → lyft → shaype, 1000 ms | "Looping animation per 1 sec – one by one" |
| Onboarding | `ALL_OFF` | "All lightboxes off" |
| Countdown, on each 3 / 2 / 1 | `FLASH_ALL {onMs:800}` | On when the number appears, off when it disappears (Yael) |
| Game | `ALL_ON` | "Lightboxes on" |
| Wrong answer ("Try again" 2 s) | `BLINK_ALL {times:2, onMs:350, offMs:350, then:on}` | "All lightboxes blink twice" |
| Correct answer | `ONLY {id of the product}` | "Correct lightbox on" |
| Next indication | `ALL_ON` | |
| Time's up | `ALL_OFF` | "Lightbox off" |
| Summary | `PATTERN` [defyne, kysse, shaype, classyc, skinboosters] ↔ [volyme, refyne, lyft, eyelight], 700 ms | "Round is over – animated lightbox" |

Timings are first proposals and still need sign-off.
