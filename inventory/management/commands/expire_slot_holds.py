from django.core.management.base import BaseCommand

from inventory.services import expire_slot_holds


class Command(BaseCommand):
    help = 'Expire stale active slot holds and release held capacity.'

    def handle(self, *args, **options):
        result = expire_slot_holds()
        self.stdout.write(
            self.style.SUCCESS(
                'Expired {expired_holds} hold(s), released {released_capacity} slot(s).'.format(
                    **result
                )
            )
        )
