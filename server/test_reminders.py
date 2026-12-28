import unittest
from datetime import datetime, timezone
from unittest.mock import patch
from zoneinfo import ZoneInfo

from pydantic import ValidationError
import main


class ReminderTests(unittest.TestCase):
    def reminder(self, **changes):
        return {
            'id': 'task', 'title': 'Teste', 'desc': '', 'date': '2026-12-28',
            'repeat': [], 'time': '09:35', 'timezone': 'America/Recife', **changes,
        }

    def pending(self, r, now, sent=()):
        data = {'users': {'user': {'email': 'test@example.invalid', 'reminders': [r]}}, 'sent': list(sent)}
        with patch.object(main, 'load', return_value=data):
            return main.pending(now)

    def test_exact_minute_and_timezone(self):
        r = self.reminder()
        self.assertFalse(self.pending(r, datetime(2026, 12, 28, 12, 34, tzinfo=timezone.utc)))
        found = self.pending(r, datetime(2026, 12, 28, 12, 35, tzinfo=timezone.utc))
        self.assertEqual(len(found), 1)
        self.assertFalse(self.pending(r, datetime(2026, 12, 28, 12, 36, tzinfo=timezone.utc), [found[0][0]]))

    def test_recurrence_and_day_boundary(self):
        r = self.reminder(date='2026-12-01', repeat=[1], time='23:59')
        self.assertFalse(self.pending(r, datetime(2026, 12, 29, 2, 58, tzinfo=timezone.utc)))
        self.assertEqual(len(self.pending(r, datetime(2026, 12, 29, 2, 59, tzinfo=timezone.utc))), 1)
        self.assertFalse(self.pending(r, datetime(2026, 12, 29, 3, 0, tzinfo=timezone.utc)))

    def test_legacy_and_missed_reminders(self):
        r = self.reminder(time=None, timezone=None)
        with patch.dict('os.environ', {'SEND_HOUR': '8'}):
            self.assertFalse(self.pending(r, datetime(2026, 12, 28, 7, 59).astimezone()))
            self.assertEqual(len(self.pending(r, datetime(2026, 12, 28, 8, 0).astimezone())), 1)
        self.assertEqual(len(self.pending(self.reminder(), datetime(2026, 12, 29, 12, 0, tzinfo=timezone.utc))), 1)

    def test_reschedule_same_day_and_validation(self):
        now = datetime(2026, 12, 28, 14, 0, tzinfo=timezone.utc)
        key = self.pending(self.reminder(), now)[0][0]
        self.assertEqual(len(self.pending(self.reminder(time='10:30'), now, [key])), 1)
        with self.assertRaises(ValidationError):
            main.Reminder(**self.reminder(time='24:00'))
        with self.assertRaises(ValidationError):
            main.Reminder(**self.reminder(timezone='Invalid/Zone'))
        self.assertEqual(main.Reminder(**self.reminder()).time, '09:35')


if __name__ == '__main__':
    unittest.main()
