#!/bin/bash
cd "$(dirname "${BASH_SOURCE[0]}")"

if [ ! -d "node_modules" ]; then
    npm install
fi

npm run dev
