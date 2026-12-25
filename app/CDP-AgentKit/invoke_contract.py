import os
import sys

from cdp import Cdp, Wallet

from agent_safety import require_testnet

# RunereumNFT on Base Sepolia. mint() can only be called by the contract owner.
CONTRACT_ADDRESS = "0xccd02527118641a9623Ae433D070c6cbE2C5773e"

ABI = [
    {
        "inputs": [{"internalType": "address", "name": "player", "type": "address"}],
        "name": "mint",
        "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
        "stateMutability": "nonpayable",
        "type": "function",
    }
]


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python invoke_contract.py <recipient address>")

    Cdp.configure(
        os.environ["CDP_API_KEY_NAME"],
        os.environ["CDP_API_KEY_PRIVATE_KEY"].replace("\\n", "\n"),
    )

    wallet = Wallet.fetch(os.environ["CDP_WALLET_ID"])
    wallet.load_seed("wallet_seed.json")
    require_testnet(wallet.network_id)

    invocation = wallet.invoke_contract(
        contract_address=CONTRACT_ADDRESS,
        abi=ABI,
        method="mint",
        args={"player": sys.argv[1]},
    )
    invocation.wait()
    print(invocation.transaction_link)
