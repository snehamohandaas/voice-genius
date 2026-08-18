"""Delete stored recordings and transcripts that are past their retention window.

Run on a schedule (cron, a container sidecar, or a task runner) so personal data
does not accumulate indefinitely:

    python manage.py purge_sessions
    python manage.py purge_sessions --all
"""

import shutil
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand

from voiceApp import services


class Command(BaseCommand):
    help = "Remove voice session folders older than AUDIO_RETENTION_HOURS."

    def add_arguments(self, parser):
        parser.add_argument(
            "--all",
            action="store_true",
            help="Delete every stored session regardless of age.",
        )

    def handle(self, *args, **options):
        if options["all"]:
            root = Path(settings.MEDIA_ROOT)
            removed = 0
            if root.exists():
                for entry in root.iterdir():
                    if entry.is_dir():
                        shutil.rmtree(entry)
                        removed += 1
            self.stdout.write(self.style.SUCCESS(f"Removed {removed} session folder(s)."))
            return

        removed = services.purge_expired_sessions()
        self.stdout.write(
            self.style.SUCCESS(
                f"Removed {removed} session folder(s) older than "
                f"{settings.AUDIO_RETENTION_HOURS} hour(s)."
            )
        )
