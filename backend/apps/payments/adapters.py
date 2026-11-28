import hashlib
import hmac
from abc import ABC, abstractmethod
from django.conf import settings


class BaseEasypaisaAdapter(ABC):
    """Contract for Easypaisa payment initiation and server-side verification."""

    is_sandbox: bool = False
    provider_name: str = "easypaisa"

    @abstractmethod
    def initiate(self, *, transaction_id: str, amount: str, payer_phone: str, description: str) -> dict:
        pass

    @abstractmethod
    def verify(self, *, transaction_id: str, verification_token: str, simulated_outcome: str = "successful") -> dict:
        pass


class EasypaisaSandboxAdapter(BaseEasypaisaAdapter):
    """
    Clearly isolated Development Payment Adapter for local testing when live Easypaisa
    merchant credentials are unavailable. Never simulates production credentials.
    """

    is_sandbox = True
    provider_name = "easypaisa_sandbox"

    @staticmethod
    def _sign(transaction_id: str, amount: str) -> str:
        secret = settings.SECRET_KEY.encode("utf-8")
        msg = f"{transaction_id}:{amount}".encode("utf-8")
        return hmac.new(secret, msg, hashlib.sha256).hexdigest()

    def initiate(self, *, transaction_id: str, amount: str, payer_phone: str, description: str) -> dict:
        token = self._sign(transaction_id, amount)
        return {
            "provider": self.provider_name,
            "is_sandbox": True,
            "notice": "Development Easypaisa Sandbox Adapter — simulated transaction for local testing only.",
            "transaction_id": transaction_id,
            "verification_token": token,
            "payer_phone": payer_phone,
            "description": description,
            "gateway_url": None,
        }

    def verify(
        self,
        *,
        transaction_id: str,
        verification_token: str,
        amount: str = "",
        simulated_outcome: str = "successful",
    ) -> dict:
        expected = self._sign(transaction_id, amount)
        if not verification_token or not hmac.compare_digest(verification_token, expected):
            return {
                "verified": False,
                "status": "failed",
                "reason": "Invalid sandbox verification signature.",
                "is_sandbox": True,
            }
        outcome = "successful" if simulated_outcome == "successful" else "failed"
        return {
            "verified": outcome == "successful",
            "status": outcome,
            "reason": "Sandbox payment verified." if outcome == "successful" else "Payment declined in sandbox simulator.",
            "is_sandbox": True,
        }


class EasypaisaProductionAdapter(BaseEasypaisaAdapter):
    """
    Production Easypaisa Merchant Gateway interface.
    Requires EASYPAISA_STORE_ID, EASYPAISA_HASH_KEY, and EASYPAISA_API_URL in backend/.env.
    """

    is_sandbox = False
    provider_name = "easypaisa_live"

    def initiate(self, *, transaction_id: str, amount: str, payer_phone: str, description: str) -> dict:
        cfg = settings.ARENASLOT_CONFIG
        if not cfg.get("EASYPAISA_STORE_ID") or not cfg.get("EASYPAISA_HASH_KEY"):
            raise RuntimeError(
                "Easypaisa production credentials (EASYPAISA_STORE_ID / EASYPAISA_HASH_KEY) are not configured."
            )
        return {
            "provider": self.provider_name,
            "is_sandbox": False,
            "transaction_id": transaction_id,
            "gateway_url": cfg["EASYPAISA_API_URL"],
            "store_id": cfg["EASYPAISA_STORE_ID"],
            "return_url": cfg["EASYPAISA_RETURN_URL"],
        }

    def verify(self, *, transaction_id: str, verification_token: str, simulated_outcome: str = "successful") -> dict:
        raise NotImplementedError(
            "Production Easypaisa status inquiry requires live merchant credentials and Easypaisa Inquiry API setup."
        )


def get_easypaisa_adapter() -> BaseEasypaisaAdapter:
    mode = settings.ARENASLOT_CONFIG.get("EASYPAISA_MODE", "sandbox_adapter")
    if mode == "live":
        return EasypaisaProductionAdapter()
    return EasypaisaSandboxAdapter()
