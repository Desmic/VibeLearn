# Try a game, then talk about it

You are about to try a video game you have never seen. You know nothing about it. Play it the way you would if a
friend sat you at their laptop and said "try this". Afterwards someone will ask you about your time with it.

You are 22. You play games on a laptop a few evenings a week.

This page is everything you need. Read it once, then begin.

## Your hour

You have about 50 minutes in all. Keep the last 20 for the questions afterwards.

- Up to 25 minutes of play. If you would stop sooner in real life, stop sooner. That is a perfectly good choice.
- About 5 minutes to write down where you stopped (below).
- The rest for the questions. They are on a page you open only after you have stopped playing (below).

## Start the game

1. Run `E:\Projects\VibeLearn\experiments\bellweather-arcade\tools\playtest\skydive-play.cmd` (double-click it, or start it from a terminal). It
   opens the game in its own Chrome window within a few seconds; nothing has to be built.
2. Make the window as large as the screen allows and keep it wider than it is tall.
3. Turn the computer's sound on if you can hear sound. If you cannot hear anything a program plays, carry on and
   say so in your notes.
4. Play with the keyboard and mouse, as a person would. The game is meant to show you what it needs; nothing about
   the controls is written here on purpose.

One game window only: the one this launcher opens. Other windows may open and close on this computer while you play
(other work is going on); leave them alone, and if one covers the game, bring the game back to the front.

## While you play

- Play naturally. Go where you want, try what you want, ignore what bores you.
- Every few minutes, add a line to your notes: the time, what you were trying to do, what you expected, what
  happened, and how it felt. Short and honest is better than complete. Write them as you go, not at the end.
- If you can record the screen (with the game's sound, if you can), record the whole session.
- If the game freezes or goes blank for more than 30 seconds, write down what you last did, reload the page once and
  carry on. If it happens again, stop.
- If nothing new has happened for three minutes and you have run out of things to try, write down where you are, what
  you tried and what you expected. Then close the game window and run the launcher again with a number after it:
  `skydive-play.cmd 2` starts later in the game. If that shows you only what you have already played, or you run out of
  things to try again, `skydive-play.cmd 3` starts near the end. Say in your notes each time you do this. These two are the
  only changes to how the game starts that you may make.

## When you stop

Write a short note: how long you played, the last thing you did, why you stopped there, and whether you would have
kept going if nobody had asked you to.

Only then open `E:\Projects\VibeLearn\experiments\bellweather-arcade\tools\playtest\skydive-questions.md`. Do not open
it before you have stopped playing, and do not play again after reading it. Write each question and your answer into
`interview.md`, one at a time, saving as you go, so that nothing is lost if your time runs out. When you have answered
them all, reply with one line only: `Done after N minutes of play; M questions answered.`

Answer the questions from memory, in your own words, with an example each time. "I did not see that" and "I could
not hear the game" are good answers when they are true. Nobody is grading you, and nothing you say is a wrong
answer.

## Where your files go

Save everything you write or record inside the repository, in this folder (create it):

`E:\Projects\VibeLearn\experiments\bellweather-arcade\quality\playtests\skydive-first-level\`

- `notes.md`: your lines from while you played, in order, and at the top:
  - the browser and the size of the game window;
  - whether you saw the game move continuously or only as separate screenshots;
  - whether you heard its sound;
  - when you started and when you stopped.
- `stop.md`: the note from "When you stop".
- `interview.md`: each question and your answer, added as you give it.
- any screen recording or screenshots you took, in the same folder.

## House rules

- Open no file in the repository except this page, the launcher above, the files you write yourself, and, once you
  have stopped playing, the page of questions you are pointed to. No source
  code, no other documents, no page source, no developer tools.
- Do not search the web or the computer for anything about the game.
- Do not change the game's address or add anything to it (the launcher's `2` and `3` above are the one exception).
- Change nothing in the repository outside your folder. Do not commit, push, install or download anything.
- When the conversation is over, close the game window and the small server window that opened with it.
