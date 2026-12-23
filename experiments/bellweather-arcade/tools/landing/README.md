# Landing a task from the shared checkout

Many workers edit one checkout at once (`docs/briefs/SWARM-20261223.md`). These two helpers let the supervisor commit
one task's work without the others' half-made edits. The steps are `docs/WORKFLOWS.md` section 5.

- `stage.py <TASK> dry|go <files>`: for files that hold more than one task's work, stages only the hunks that carry
  the task's `(task ID)` mark. Files only this task touched are staged whole with `git add <path>`.
- `idx-tsc.sh`: type-checks the staged tree by itself, so a commit that would not compile alone is caught before it is
  made. Its scratch folder (`_scratch_review/sup/idx/`) holds a junction to `node_modules`: never remove it by recursing.

Both read and write the index only; neither touches the working tree, stashes, or applies a patch.
