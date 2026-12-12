import os

from dotenv import load_dotenv

load_dotenv()

SMS_MODE = os.getenv("SMS_MODE", "console")


def send_sms(mobile: str, message: str) -> str:
    if SMS_MODE == "console":
        print(f"[SMS to {mobile}] {message}")
        return "Console"
    raise NotImplementedError("Real SMS gateway is not connected yet")