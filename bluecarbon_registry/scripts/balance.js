const { ethers } = require("hardhat");

async function main() {
	const [deployer] = await ethers.getSigners();
	const balanceWei = await ethers.provider.getBalance(deployer.address);
	console.log("Deployer:", deployer.address);
	console.log("Balance:", ethers.formatEther(balanceWei), "MATIC");
}

main().catch((err) => {
	console.error(err);
	process.exitCode = 1;
});
