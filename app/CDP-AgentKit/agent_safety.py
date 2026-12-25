"""Guardrails shared by the agent scripts."""

import os

TESTNETS = {"base-sepolia"}


def save_wallet_data(path: str, data: str) -> None:
    """Write wallet data (it contains the seed) readable only by the current user."""
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as f:
        # The mode above only applies to new files, so tighten existing ones too.
        os.fchmod(f.fileno(), 0o600)
        f.write(data)


def require_testnet(network_id) -> None:
    """Refuse to run against real funds unless ALLOW_MAINNET=true is set."""
    if network_id in TESTNETS or os.environ.get("ALLOW_MAINNET", "").lower() == "true":
        return
    raise SystemExit(
        f"Refusing to run on network '{network_id}'. "
        "Set ALLOW_MAINNET=true if you really want the agent to control real funds."
    )


def autonomous_max_steps() -> int:
    """Number of autonomous rounds before the agent stops (AUTONOMOUS_MAX_STEPS, default 10)."""
    raw = os.environ.get("AUTONOMOUS_MAX_STEPS", "10")
    try:
        steps = int(raw)
    except ValueError:
        steps = 0
    if steps < 1:
        raise SystemExit("AUTONOMOUS_MAX_STEPS must be a whole number of at least 1")
    return steps
