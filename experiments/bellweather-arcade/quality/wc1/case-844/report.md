# Flow check — 2026-12-19T17:38:38.308Z

**9 passed, 0 failed, 0 warnings**

| Segment | Check | Result | Detail |
|---|---|---|---|
| case | the city level starts at the attack | pass | {"t":-1,"shot":false,"square":null,"music":1,"step":null,"traded":false,"beat":"attack","warden":"","cut":1,"cards":0,"mira":true} |
| case | he asks the square "What is it for?" (as speech over him, no card) | pass | {"askAt":2.4000000000000004,"cardsSeen":0,"lines":["The new one. You beep. You blink. You think.","What is it for?","Every morning you say yourselves again so that you will not hear that. I can take it away.","Thinking, I allow. Talking, I don't.","Hush.","You do not know either."],"cast":true} |
| case | the square goes quiet person by person after the question (at least 3 people, one at a time) | pass | [[2.4,1],[2.8,2],[3.4,3],[3.8,4],[4.2,5],[4.4,6],[4.6,7],[5,8]] |
| case | the music is held down while the square is quiet, and comes back with the voices | pass | {"musicMin":0.12,"back":{"music":1,"t":23.400000000000002}} |
| case | then "Every morning … I can take it away.", and the faces ease as the voices lift | pass | {"askAt":2.4000000000000004,"offerAt":6,"easedAt":12.8} |
| case | Mira trades herself and is gone | pass | {"t":-1,"shot":false,"square":{"still":8,"of":8,"eased":true},"music":1,"step":null,"traded":true,"beat":"spark","warden":"","cut":null,"cards":0,"mira":false} |
| case | "Hush." then "You do not know either." to Zip, after "Thinking, I allow. Talking, I don't." | pass | ["The new one. You beep. You blink. You think.","What is it for?","Every morning you say yourselves again so that you will not hear that. I can take it away.","Thinking, I allow. Talking, I don't.","Hush.","You do not know either."] |
| case | his voice is taken: the spark beat follows the case | pass | {"t":-1,"shot":false,"square":{"still":8,"of":8,"eased":true},"music":1,"step":null,"traded":true,"beat":"spark","warden":"","cut":null,"cards":0,"mira":false} |
| all | no page errors | pass |  |

## Screenshots
- 00-case-case-ask.png
- 01-case-case-quiet.png
- 02-case-case-eased.png
- 03-case-case-either.png