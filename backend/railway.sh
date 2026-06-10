#!/usr/bin/env bash
set -o errexit

python manage.py migrate --noinput
python manage.py seed_data
python manage.py collectstatic --noinput
