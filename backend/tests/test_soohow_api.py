"""Backend API tests for SOOHOW CENTRAL ASIA."""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL") or "https://soohow-central.preview.emergentagent.com"
BASE_URL = BASE_URL.rstrip("/")


@pytest.fixture(scope="module")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------- Health & root ----------
class TestHealth:
    def test_root(self, api):
        r = api.get(f"{BASE_URL}/api/")
        assert r.status_code == 200
        body = r.json()
        assert body.get("status") == "ok"

    def test_health_telegram_configured(self, api):
        r = api.get(f"{BASE_URL}/api/health")
        assert r.status_code == 200
        body = r.json()
        assert body["status"] == "ok"
        assert body["telegram_configured"] is True


# ---------- Legacy status endpoints ----------
class TestStatus:
    def test_post_and_get_status(self, api):
        payload = {"client_name": "TEST_pytest_client"}
        rp = api.post(f"{BASE_URL}/api/status", json=payload)
        assert rp.status_code == 200
        created = rp.json()
        assert created["client_name"] == "TEST_pytest_client"
        assert "id" in created and isinstance(created["id"], str)

        rg = api.get(f"{BASE_URL}/api/status")
        assert rg.status_code == 200
        rows = rg.json()
        assert isinstance(rows, list)
        # _id leakage check
        for row in rows:
            assert "_id" not in row
        assert any(r.get("client_name") == "TEST_pytest_client" for r in rows)


# ---------- Quote request ----------
class TestQuoteRequest:
    def test_quote_request_success(self, api):
        payload = {
            "full_name": "TEST_Pytest QuoteUser",
            "phone": "+998901234567",
            "email": "TEST_quote@example.com",
            "company": "TEST_Co",
            "product_name": "Density Meter",
            "product_model": "DMA-5000",
            "quantity": "2",
            "message": "TEST_pytest quote request"
        }
        r = api.post(f"{BASE_URL}/api/quote-request", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "id" in data and isinstance(data["id"], str)
        assert data["status"] == "received"
        assert data["telegram_sent"] is True
        assert "created_at" in data

        # Verify lead persisted via /api/leads
        lr = api.get(f"{BASE_URL}/api/leads")
        assert lr.status_code == 200
        leads = lr.json()
        match = [l for l in leads if l.get("id") == data["id"]]
        assert match, "Quote lead not persisted"
        lead = match[0]
        assert lead["full_name"] == payload["full_name"]
        assert lead["type"] == "quote"
        assert lead.get("telegram_sent") is True
        assert "_id" not in lead

    def test_quote_request_validation_missing_fields(self, api):
        r = api.post(f"{BASE_URL}/api/quote-request", json={"email": "x@x.com"})
        assert r.status_code == 422

    def test_quote_request_short_name(self, api):
        r = api.post(f"{BASE_URL}/api/quote-request",
                     json={"full_name": "A", "phone": "12345"})
        assert r.status_code == 422


# ---------- Contact ----------
class TestContact:
    def test_contact_success(self, api):
        payload = {
            "full_name": "TEST_Pytest ContactUser",
            "phone": "+998900000000",
            "email": "TEST_contact@example.com",
            "subject": "TEST_subject",
            "message": "TEST_pytest contact message"
        }
        r = api.post(f"{BASE_URL}/api/contact", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["status"] == "received"
        assert data["telegram_sent"] is True
        assert isinstance(data["id"], str)

        lr = api.get(f"{BASE_URL}/api/leads")
        assert lr.status_code == 200
        leads = lr.json()
        match = [l for l in leads if l.get("id") == data["id"]]
        assert match, "Contact lead not persisted"
        lead = match[0]
        assert lead["type"] == "contact"
        assert lead["message"] == payload["message"]
        assert "_id" not in lead

    def test_contact_validation_missing_message(self, api):
        r = api.post(f"{BASE_URL}/api/contact",
                     json={"full_name": "TEST_NoMsg", "phone": "12345"})
        assert r.status_code == 422

    def test_contact_validation_missing_required(self, api):
        r = api.post(f"{BASE_URL}/api/contact", json={})
        assert r.status_code == 422


# ---------- Leads ----------
class TestLeads:
    def test_leads_no_objectid_leak(self, api):
        r = api.get(f"{BASE_URL}/api/leads")
        assert r.status_code == 200
        leads = r.json()
        assert isinstance(leads, list)
        for lead in leads:
            assert "_id" not in lead
            assert "id" in lead
            assert "type" in lead
