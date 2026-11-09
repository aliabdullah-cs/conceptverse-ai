#!/bin/sh
set -eu

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "Applying database migrations..."
  python manage.py migrate --noinput
fi

echo "Collecting static files..."
python manage.py collectstatic --noinput --clear

if [ "${SEED_CATALOG:-false}" = "true" ]; then
  echo "Seeding curated catalog..."
  python manage.py seed_catalog
fi

if [ "${SEED_DEMO:-false}" = "true" ]; then
  echo "Seeding demo learner..."
  python manage.py seed_demo
fi

exec "$@"
