import getpass
from django.contrib.auth.models import Group, User
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.models import StaffProfile


class Command(BaseCommand):
    help = 'Reset the admin staff account: prompts for username and password, hashes with set_password(), and creates/updates only that user and its StaffProfile.'

    def add_arguments(self, parser):
        parser.add_argument('--username', default='', help='Admin username (prompted if omitted).')
        parser.add_argument('--role', default=StaffProfile.ROLE_MANAGER, help='Staff role for the StaffProfile.')

    def handle(self, *args, **options):
        username = (options.get('username') or '').strip()
        if not username:
            username = input('Admin username: ').strip()
        if not username:
            raise CommandError('Username is required.')

        password = getpass.getpass('Admin password: ')
        if not password:
            raise CommandError('Password is required.')
        confirm = getpass.getpass('Confirm admin password: ')
        if password != confirm:
            raise CommandError('Passwords do not match.')

        role = options.get('role') or StaffProfile.ROLE_MANAGER

        with transaction.atomic():
            user, _ = User.objects.get_or_create(
                username=username,
                defaults={'is_active': True, 'is_staff': True},
            )
            user.is_active = True
            user.is_staff = True
            user.set_password(password)
            user.save()

            StaffProfile.objects.update_or_create(
                user=user,
                defaults={'role': role},
            )

            manager_group, _ = Group.objects.get_or_create(name='Manager')
            kitchen_group, _ = Group.objects.get_or_create(name='Kitchen Staff')
            user.groups.remove(kitchen_group)
            user.groups.add(manager_group)

        # Safe confirmation only - no credentials or hashes are printed.
        self.stdout.write(self.style.SUCCESS(
            f"Admin account '{username}' reset (active={user.is_active}, staff={user.is_staff}, role={role})."
        ))
