#!/bin/bash
echo "Inicializando Rollback"
rm -rf lastversion
mkdir -p lastversion/frontend lastversion/backend
cp -r green/frontend/* lastversion/frontend
cp -r green/backend/* lastversion/backend

echo "Se limpio green"
rm -rf green/frontend/*
rm -rf green/backend/*
cp -r blue/frontend/* green/frontend
cp -r blue/backend/* green/backend

echo "Reiniciando contenedor"
docker compose up -d --build green_backend
docker compose up -d --build green_frontend

echo "Rollback Finalizado"