#!/bin/bash

echo "Starting backend..."
cd backend
./run.sh &
BACKEND_PID=$!

sleep 3

echo "Starting frontend..."
cd ../frontend
./run.sh &
FRONTEND_PID=$!

wait $BACKEND_PID $FRONTEND_PID
