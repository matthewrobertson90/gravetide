#!/bin/bash
# every plate, one after the other; -q quick, -m middling, nothing for full. then: python3 p15.py <ids> final
cd "$(dirname "$0")"; export OMP_NUM_THREADS=1
python3 reaver.py longline haulin slipway breakwater bloodmoney $1; python3 pyre.py itwas keg rocks come quay $1; python3 storm.py rooffrost looseslate icerope icebreak tapping $1; python3 stalker.py drinks duckgun eeltrap nosaw drop $1; python3 binder.py handbell stitch broth reckon highwater $1
