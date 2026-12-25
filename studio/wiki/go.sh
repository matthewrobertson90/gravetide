#!/bin/sh
# copy the page sources over a built site without repacking the pictures (only while working on the look)
cp "$(dirname "$0")"/site/* /tmp/wiki/site/
