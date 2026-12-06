# Reflection (400-600 words)

> How this text was written: I answered five reflection questions in Russian on 2026-12-06 (my answers are quoted
> at the end). Claude put them into this structure and English and added facts from the project history. The
> opinions and decisions are mine.

## From first prompt to launch

The hardest part was not the code. It was describing myself well enough that the AI could tell my story on the site.
I wrote a long text about my studies, roles, hobbies and sport, and every time something was missing or vague the
result was vague too. Later I kept adding facts: the lyceum years, chess, TETR.IO, football and volleyball results,
the geography olympiad, and my Blender work.

I decided myself what goes on the site and how it should look. I chose to show my name and photo but no phone,
address, email or grades. I removed two projects that I could not show code for, and I published the code of my file
hub and my ticket bot instead, after the private data was taken out. I kept the main screen and the particle objects
because I liked them.

The AI did not do the design well, and I saw it straight away. The first version looked like a terminal: the
monospace font was hard to read, the particle animation looked cheap, and the shapes changed too fast while I was
scrolling. I asked for a calmer design, a readable font and more space between sections, and the second version fixed
these problems.

## What I verified

What I liked most is how easy it was to build the site and how much attention went into protecting my data. The
contact form has CSRF protection, a honeypot, rate limits and prepared statements, and passwords for the hosting and
the database never went into the repository or into the chat. Before my bot became public, the real names, IIN numbers
and phone numbers of buyers in its tests were replaced with fictional ones.

I checked the site myself several times and reported what was wrong. One report, that the particles did not move, was
caused by my own Windows setting: animation effects were off, so the site correctly showed a still shape. The
automated tests cover the three languages, navigation, the form, accessibility and the particle story in Chromium,
Firefox and WebKit.

## Remaining limitations

- The test with another person was short: a friend checked five points on their phone and reported no problems.
- Video playback in Safari was not checked on a real device.
- The free hosting is slow and adds its own bot protection.
- The design is clean, but I still do not think it is very original.

## Next improvement

Next time I would come up with a more interesting design myself, with my own sketch or references, instead of letting
the AI choose the style first.

## My original answers (2026-12-06)

1. Легкость создания сайта и в защите моих данных
2. ИИ не очень сделал мне дизайн сайта и это было очень сильно заметно сразу нечитаемый шрифт, частицы и тематика
3. Все решил сам именно что должно стоять на сайте и как это должно выглядить
4. Хорошо расписать себе чтобы ИИ мог качественно рассказать обо мне в сайте
5. Придумыл бы более интересный дизайн
