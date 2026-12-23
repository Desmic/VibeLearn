#!/bin/bash
# room.sh <GB> <command...>
# Waits until the PC has that many GB of memory available, then runs the command. For the heavy steps that many
# workers run at once in one checkout: a type check, a build, a Blender job.
#   bash tools/probes/room.sh 4 npx tsc --noEmit
# Why: memory is this PC's ceiling. Three game windows hold about 8 GB; a type check takes about 2.5 GB for a minute.
# When memory runs out, allocations fail everywhere at once: the game windows lose their WebGL context and a build
# dies half-way. After ten minutes of waiting the command runs anyway, and says so.
need=${1:-4}; shift
n=0
while :; do
  avail=$(node -e "console.log(Math.floor(require('os').freemem()/1073741824))" 2>/dev/null)
  [ "${avail:-0}" -ge "$need" ] && break
  n=$((n+1)); echo "$(date +%H:%M:%S) waiting for memory: ${avail} GB available, ${need} wanted" >&2
  if [ $n -ge 40 ]; then echo "$(date +%H:%M:%S) went ahead after ten minutes of waiting" >&2; break; fi
  sleep 15
done
exec "$@"
