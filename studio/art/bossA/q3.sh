while pgrep -f "queue.sh saint" >/dev/null; do sleep 2; done
./queue.sh "witch 0 512 16" "moth 0 512 16"
