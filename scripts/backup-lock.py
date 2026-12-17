"""One OS lock for the button, CLI and launchd; crashes release it automatically."""
import fcntl
import os
import sys

with open(sys.argv[1], "a") as lock:
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        sys.exit("Another backup is running; try again when it finishes.")
    os.set_inheritable(lock.fileno(), True)
    os.execvp(sys.argv[2], sys.argv[2:])
