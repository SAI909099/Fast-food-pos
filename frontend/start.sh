#!/bin/bash
cd "$(dirname "$0")"
echo "Starting React frontend on port 5173..."
npm run dev -- --host 0.0.0.0
