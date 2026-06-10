#!/usr/bin/env python
"""Railway deployment entry point."""
import os
import django
from django.core.management import execute_from_command_line

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'rinse_rise.settings')
django.setup()

if __name__ == '__main__':
    from django.core.management import call_command
    call_command('migrate', '--noinput')
    try:
        call_command('seed_data')
    except Exception:
        pass
    call_command('collectstatic', '--noinput')
    os.execvp('gunicorn', ['gunicorn', 'rinse_rise.wsgi', '--bind', f'0.0.0.0:{os.environ.get("PORT", "8000")}', '--log-file', '-'])
