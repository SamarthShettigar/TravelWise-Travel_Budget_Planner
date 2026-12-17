from datetime import date, timedelta
from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient
from .models import Trip, Expense


class TravelWiseAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='alice@example.com',
            email='alice@example.com',
            first_name='Alice',
            password='Password@123',
        )
        self.other_user = User.objects.create_user(
            username='bob@example.com',
            email='bob@example.com',
            first_name='Bob',
            password='Password@123',
        )

    def test_health_check(self):
        res = self.client.get('/api/health/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['status'], 'ok')

    def test_demo_login_creates_seeded_trips(self):
        res = self.client.post('/api/auth/demo/')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn('access', data['tokens'])
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {data['tokens']['access']}")
        trips_res = self.client.get('/api/trips/')
        self.assertEqual(trips_res.status_code, 200)
        self.assertGreaterEqual(len(trips_res.json()), 2)

    def test_trip_analytics_and_ownership(self):
        self.client.force_authenticate(user=self.user)
        today = date.today()
        create_res = self.client.post('/api/trips/', {
            'name': 'Kyoto Autumn',
            'budget': 1000,
            'start_date': str(today),
            'end_date': str(today + timedelta(days=4)),
            'currency': 'USD',
            'travelers': 2,
            'trip_style': 'Balanced',
            'emergency_buffer_pct': 10,
        }, format='json')
        self.assertEqual(create_res.status_code, 201)
        trip_id = create_res.json()['id']

        exp_res = self.client.post('/api/expenses/', {
            'trip': trip_id,
            'title': 'JR Pass',
            'category': 'Transport',
            'amount': 300,
            'spend_type': 'Essential',
            'date': str(today),
            'paid_by': 'Alice',
        }, format='json')
        self.assertEqual(exp_res.status_code, 201)

        detail = self.client.get(f'/api/trips/{trip_id}/').json()
        self.assertEqual(detail['total_spent'], 300.0)
        self.assertEqual(detail['buffer_amount'], 100.0)
        self.assertEqual(detail['spendable_budget'], 900.0)
        self.assertEqual(detail['remaining'], 700.0)
        self.assertEqual(detail['per_person_budget'], 500.0)
        self.assertEqual(detail['per_person_spent'], 150.0)
        self.assertEqual(detail['days_total'], 5)
        self.assertEqual(detail['daily_budget'], 180.0)

        # Other user cannot attach expenses to Alice's trip
        self.client.force_authenticate(user=self.other_user)
        bad_res = self.client.post('/api/expenses/', {
            'trip': trip_id,
            'title': 'Sneaky',
            'category': 'Food',
            'amount': 50,
        }, format='json')
        self.assertEqual(bad_res.status_code, 400)
