#!/usr/bin/env bash
set -o errexit

npm ci
npm run build
pip install -r requirements.txt
python travel_budget_backend/manage.py collectstatic --no-input
python travel_budget_backend/manage.py migrate
