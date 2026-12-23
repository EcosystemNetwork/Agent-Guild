import { loadFixture } from "@nomicfoundation/hardhat-toolbox-viem/network-helpers";
import { expect } from "chai";
import hre from "hardhat";
import { getAddress } from "viem";

async function deployFixture() {
  const [owner, other] = await hre.viem.getWalletClients();
  const nft = await hre.viem.deployContract("RunereumNFT", [
    "RunereumToken",
    "SRUNE",
    owner.account.address,
  ]);
  const token = await hre.viem.deployContract("RunereumToken", [
    "RunereumToken",
    "SRUNE",
    "ipfs://base-uri/",
    "ipfs://contract-uri",
    owner.account.address,
  ]);
  return { nft, token, owner, other, asOther: { account: other.account } };
}

describe("RunereumNFT", function () {
  it("lets the owner mint sequential tokens", async function () {
    const { nft, other } = await loadFixture(deployFixture);
    await nft.write.mint([other.account.address]);
    await nft.write.mint([other.account.address]);

    const holder = getAddress(other.account.address);
    expect(await nft.read.ownerOf([1n])).to.equal(holder);
    expect(await nft.read.ownerOf([2n])).to.equal(holder);
  });

  it("rejects mint and setUris from anyone else", async function () {
    const { nft, other, asOther } = await loadFixture(deployFixture);
    await expect(
      nft.write.mint([other.account.address], asOther)
    ).to.be.rejectedWith("OwnableUnauthorizedAccount");
    await expect(
      nft.write.setUris([1n, "ipfs://a", "ipfs://b"], asOther)
    ).to.be.rejectedWith("OwnableUnauthorizedAccount");
  });

  // Callers must pass the metadata JSON first, or marketplaces cannot read it.
  it("uses the first setUris argument as tokenURI", async function () {
    const { nft, other } = await loadFixture(deployFixture);
    await nft.write.mint([other.account.address]);
    await nft.write.setUris([1n, "ipfs://first", "ipfs://second"]);
    expect(await nft.read.tokenURI([1n])).to.equal("ipfs://first");
  });

  it("moves mint rights with ownership", async function () {
    const { nft, owner, other, asOther } = await loadFixture(deployFixture);
    await nft.write.transferOwnership([other.account.address]);
    await expect(
      nft.write.mint([owner.account.address])
    ).to.be.rejectedWith("OwnableUnauthorizedAccount");
    await nft.write.mint([owner.account.address], asOther);
    expect(await nft.read.balanceOf([owner.account.address])).to.equal(1n);
  });
});

describe("RunereumToken", function () {
  it("lets only the owner mint, and tracks supply", async function () {
    const { token, other, asOther } = await loadFixture(deployFixture);
    await token.write.mint([other.account.address, 7n, 5n]);
    expect(await token.read.totalSupply([7n])).to.equal(5n);
    await expect(
      token.write.mint([other.account.address, 7n, 5n], asOther)
    ).to.be.rejectedWith("OwnableUnauthorizedAccount");
  });

  it("builds token URIs from the base URI", async function () {
    const { token } = await loadFixture(deployFixture);
    expect(await token.read.uri([7n])).to.equal("ipfs://base-uri/7.json");
  });

  it("blocks transfers while paused", async function () {
    const { token, owner, other, asOther } = await loadFixture(deployFixture);
    await token.write.mint([other.account.address, 1n, 1n]);
    await token.write.pause();
    const transfer = [other.account.address, owner.account.address, 1n, 1n, "0x"] as const;
    await expect(
      token.write.safeTransferFrom(transfer, asOther)
    ).to.be.rejectedWith("EnforcedPause");
    await token.write.unpause();
    await token.write.safeTransferFrom(transfer, asOther);
    expect(await token.read.balanceOf([owner.account.address, 1n])).to.equal(1n);
  });
});
