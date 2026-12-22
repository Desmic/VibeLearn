# Task QA2: the three code reads into the defect ledger (a copying task)

23 December 2026. Supervisor: Claude. Owner: Desmic.

`experiments/bellweather-arcade/qa/README.md` says how defects are kept. The ledger
`experiments/bellweather-arcade/qa/found-20261222.md` has a section "Code read CR2" in its "Defects found"
part. Add, in the same form and directly after that section, one section each for
`docs/reviews/CODE-REVIEW-CR3a-20261223.md`, `CODE-REVIEW-CR3b-20261223.md` and `CODE-REVIEW-CR3c-20261223.md`:
one row per fault, keeping the review's own id (CR3a-01 ...), with the same columns the CR2 rows use, the
build given as `1a7e0b3`, the evidence as the review file, the cause column holding the review's "smallest
mend", and the status `open`. Give the severity only where the review gives one; otherwise write "not given".
Copy the review's words; shorten only to fit a row; invent nothing. The reviews' questions are not rows.

Keep the file's line endings (read bytes, detect CRLF, write the same). Change no other file. No git command
that changes anything, no subagents. Report: how many rows you added per review, and the model you run as.
