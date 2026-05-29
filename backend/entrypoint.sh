#!/bin/sh
set -e

if [ "${RUN_MAKEMIGRATIONS:-false}" = "true" ]; then
    echo "[entrypoint] makemigrations..."
    uv run python manage.py makemigrations scheduling --no-input
fi

echo "[entrypoint] migrate..."
uv run python manage.py migrate --no-input

if [ "${CREATE_SUPERUSER:-false}" = "true" ]; then
    echo "[entrypoint] createsuperuser..."
    uv run python manage.py shell -c "
from django.contrib.auth import get_user_model
import os
User = get_user_model()
username = os.environ.get('DJANGO_SUPERUSER_USERNAME', 'admin')
if not User.objects.filter(username=username).exists():
    User.objects.create_superuser(
        username=username,
        email=os.environ.get('DJANGO_SUPERUSER_EMAIL', ''),
        password=os.environ.get('DJANGO_SUPERUSER_PASSWORD', 'admin'),
    )
    print('[entrypoint] superuser created:', username)
else:
    print('[entrypoint] superuser already exists, skipping')
"
fi

if [ "${SEED_DATA:-false}" = "true" ]; then
    echo "[entrypoint] seed_data..."
    uv run python manage.py seed_data
fi

echo "[entrypoint] starting: $*"
exec "$@"
