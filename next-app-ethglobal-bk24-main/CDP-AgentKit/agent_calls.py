import json
import os
import sys
import time
from langchain_core.messages import HumanMessage
from langchain_openai import ChatOpenAI
from langgraph.checkpoint.memory import MemorySaver
from langgraph.prebuilt import create_react_agent

# Import CDP Agentkit Langchain Extension.
from cdp_langchain.agent_toolkits import CdpToolkit
from cdp_langchain.utils import CdpAgentkitWrapper
from cdp_langchain.tools import CdpTool
from pydantic import BaseModel, Field

from agent_safety import autonomous_max_steps, require_testnet, save_wallet_data
from cdp import *
import re

# Configure a file to persist the agent's CDP MPC Wallet Data.
wallet_data_file = "wallet_data2.txt"


def initialize_agent():
    """Initialize the agent with CDP Agentkit."""
    # Initialize LLM.
    llm = ChatOpenAI(model="gpt-4o-mini")

    wallet_data = None

    if os.path.exists(wallet_data_file):
        with open(wallet_data_file) as f:
            wallet_data = f.read()

    # Configure CDP Agentkit Langchain Extension.
    values = {}
    if wallet_data is not None:
        # If there is a persisted agentic wallet, load it and pass to the CDP Agentkit Wrapper.
        values = {"cdp_wallet_data": wallet_data}

    agentkit = CdpAgentkitWrapper(**values)
    # A saved wallet keeps its own network, so check the wallet and not NETWORK_ID.
    require_testnet(agentkit.wallet.network_id)

    # persist the agent's CDP MPC Wallet Data.
    wallet_data = agentkit.export_wallet()
    save_wallet_data(wallet_data_file, wallet_data)

    # Initialize CDP Agentkit Toolkit and get tools.
    cdp_toolkit = CdpToolkit.from_cdp_agentkit_wrapper(agentkit)
    tools = cdp_toolkit.get_tools()

    # Store buffered conversation history in memory.
    memory = MemorySaver()
    config = {"configurable": {"thread_id": "CDP Agentkit Chatbot Example!"}}

    # Create ReAct Agent using the LLM and CDP Agentkit tools.
    return create_react_agent(
        llm,
        tools=tools,
        checkpointer=memory,
        state_modifier=
        "You are a helpful agent that can interact onchain using the Coinbase Developer Platform Agentkit. You are empowered to interact onchain using your tools. If you ever need funds, you can request them from the faucet if you are on network ID `base-sepolia`. If not, you can provide your wallet details and request funds from the user. If someone asks you to do something you can't do with your currently available tools, you must say so, and encourage them to implement it themselves using the CDP SDK + Agentkit, recommend they go to docs.cdp.coinbase.com for more informaton. Be concise and helpful with your responses. Refrain from restating your tools' descriptions unless it is explicitly requested.",
    ), config


# Autonomous Mode
def run_autonomous_mode(agent_executor, config, interval=10):
    """Run the agent autonomously with specified intervals."""
    max_steps = autonomous_max_steps()
    print(f"Starting autonomous mode ({max_steps} rounds)...")
    for _ in range(max_steps):
        try:
            # Provide instructions autonomously
            thought = (
                "Be creative and do something interesting on the blockchain. "
                "Choose an action or set of actions and execute it that highlights your abilities."
            )

            # Run agent in autonomous mode
            for chunk in agent_executor.stream(
                {"messages": [HumanMessage(content=thought)]}, config):
                if "agent" in chunk:
                    print(chunk["agent"]["messages"][0].content)
                elif "tools" in chunk:
                    print(chunk["tools"]["messages"][0].content)
                print("-------------------")

            # Wait before the next action
            time.sleep(interval)

        except KeyboardInterrupt:
            print("Goodbye Agent!")
            sys.exit(0)


# Chat Mode
def run_chat_mode(agent_executor, config):
    """Run the agent interactively based on user input."""
    print("Starting chat mode... Type 'exit' to end.")
    while True:
        try:
            user_input = input("\nUser: ")
            if user_input.lower() == "exit":
                break

            # Run agent with the user's input in chat mode
            for chunk in agent_executor.stream(
                {"messages": [HumanMessage(content=user_input)]}, config):
                if "agent" in chunk:
                    print(chunk["agent"]["messages"][0].content)
                elif "tools" in chunk:
                    print(chunk["tools"]["messages"][0].content)
                print("-------------------")

        except KeyboardInterrupt:
            print("Goodbye Agent!")
            sys.exit(0)


# Mode Selection
def choose_mode():
    """Choose whether to run in autonomous or chat mode based on user input."""
    while True:
        print("\nAvailable modes:")
        print("1. chat    - Interactive chat mode")
        print("2. auto    - Autonomous action mode")

        choice = input(
            "\nChoose a mode (enter number or name): ").lower().strip()
        if choice in ["1", "chat"]:
            return "chat"
        elif choice in ["2", "auto"]:
            return "auto"
        print("Invalid choice. Please try again.")


def main():
    """Start the chatbot agent."""
    agent_executor, config = initialize_agent()

    mode = choose_mode()
    if mode == "chat":
        run_chat_mode(agent_executor=agent_executor, config=config)
    elif mode == "auto":
        run_autonomous_mode(agent_executor=agent_executor, config=config)


def createERC20(agent_executor, config, token_name, token_symbol, supply):
    try:
        prompt = f"I want to create an ERC20 contract with the following inforemation: Name=`{token_name}`, Symbol=`{token_symbol}`, Initial Supply=`{supply}`. only return json foramtion."
        user_input = prompt
        result = ''
        for chunk in agent_executor.stream(
            {"messages": [HumanMessage(content=user_input)]}, config):
            if "agent" in chunk:
                result += (chunk["agent"]["messages"][0].content)

    except KeyboardInterrupt:
        print("Goodbye Agent!")
        sys.exit(0)
    print(extract_json(result))


def extract_json(input_string):
    """
    解析输入字符串并提取 JSON 对象内容（去掉 ```json 标签）。

    :param input_string: 包含 JSON 的字符串
    :return: 提取的 JSON 字符串或 None
    """
    # 使用正则表达式提取 JSON 部分
    json_pattern = re.compile(r"```json\n(.*?)\n```", re.DOTALL)
    match = json_pattern.search(input_string)

    if match:
        json_string = match.group(1).strip()  # 去掉首尾多余空格
        try:
            # 验证是否是有效的 JSON 格式
            json.loads(json_string)
            return json_string
        except json.JSONDecodeError:
            return None
    else:
        return None


if __name__ == "__main__":
    agent_executor, config = initialize_agent()
    token_name = 'erc20_rock'
    token_symbol = 'RK'
    supply = '1000000000000000000'
    createERC20(agent_executor, config, token_name, token_symbol, supply)
