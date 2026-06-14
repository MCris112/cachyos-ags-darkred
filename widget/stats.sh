#!/bin/bash
if [ "$1" = "cpu" ]; then
    # Parse CPU usage percentage safely across locales
    top -b -n 1 | grep "Cpu(s)" | awk '{print $2}' | sed 's/,/./' | awk '{print $1"%"}'
elif [ "$1" = "ram" ]; then
    # Calculate RAM usage percentage
    free -m | awk '/Mem:/ { printf("%d%%\n", $3/$2*100) }'
fi
