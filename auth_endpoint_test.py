import json
import urllib.request
from urllib.error import HTTPError

BASE = "http://localhost:5000/api"
USER = {
    "name": "Auth Test EndToEnd",
    "email": "auth-test-e2e@awaaz.ai",
    "password": "Password123!",
}

try:
    # Signup
    signup_req = urllib.request.Request(
        f"{BASE}/auth/signup",
        data=json.dumps(USER).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(signup_req) as resp:
        print("signup", resp.status)
        signup_body = resp.read().decode("utf-8")
        print(signup_body)

    # Login
    login_req = urllib.request.Request(
        f"{BASE}/auth/login",
        data=json.dumps({"email": USER["email"], "password": USER["password"]}).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(login_req) as resp:
        print("login", resp.status)
        login_body = json.loads(resp.read().decode("utf-8"))
        print(json.dumps(login_body, indent=2))

    token = login_body["data"]["token"]

    # Current user
    me_req = urllib.request.Request(
        f"{BASE}/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    with urllib.request.urlopen(me_req) as resp:
        print("me", resp.status)
        print(resp.read().decode("utf-8"))

    # Profile protected route
    profile_req = urllib.request.Request(
        f"{BASE}/profile",
        headers={"Authorization": f"Bearer {token}"},
    )
    with urllib.request.urlopen(profile_req) as resp:
        print("profile", resp.status)
        print(resp.read().decode("utf-8"))

    # Logout
    logout_req = urllib.request.Request(
        f"{BASE}/auth/logout",
        data=b"",
        headers={"Authorization": f"Bearer {token}"},
    )
    logout_req.get_method = lambda: "POST"
    with urllib.request.urlopen(logout_req) as resp:
        print("logout", resp.status)
        print(resp.read().decode("utf-8"))

except HTTPError as err:
    body = err.read().decode("utf-8") if err.fp else ""
    print(f"HTTPError {err.code}")
    print(body)
except Exception as err:
    print("ERROR", err)
