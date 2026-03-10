const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Starting deployment to Polygon Amoy testnet...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await deployer.provider.getBalance(deployer.address)), "MATIC");

  // Deploy Carbon Credit Token
  console.log("\n📄 Deploying Carbon Credit Token...");
  const CarbonCredit = await ethers.getContractFactory("CarbonCredit");
  const carbonCredit = await CarbonCredit.deploy(
    "Blue Carbon Credit Token",
    "BCCT",
    deployer.address // Admin address
  );
  await carbonCredit.waitForDeployment();
  const carbonCreditAddress = await carbonCredit.getAddress();
  console.log("✅ Carbon Credit Token deployed to:", carbonCreditAddress);

  // Deploy Carbon Registry
  console.log("\n📄 Deploying Carbon Registry...");
  const CarbonRegistry = await ethers.getContractFactory("CarbonRegistry");
  const carbonRegistry = await CarbonRegistry.deploy(
    carbonCreditAddress, // Carbon credit token address
    deployer.address // Admin address
  );
  await carbonRegistry.waitForDeployment();
  const carbonRegistryAddress = await carbonRegistry.getAddress();
  console.log("✅ Carbon Registry deployed to:", carbonRegistryAddress);

  // Deploy Carbon Credit NFT
  console.log("\n📄 Deploying Carbon Credit NFT...");
  const CarbonCreditNFT = await ethers.getContractFactory("CarbonCreditNFT");
  const carbonCreditNFT = await CarbonCreditNFT.deploy(
    "Blue Carbon Credit Certificate",
    "BCCC",
    deployer.address // Admin address
  );
  await carbonCreditNFT.waitForDeployment();
  const carbonCreditNFTAddress = await carbonCreditNFT.getAddress();
  console.log("✅ Carbon Credit NFT deployed to:", carbonCreditNFTAddress);

  // Grant MINTER role to Carbon Registry
  console.log("\n🔐 Setting up roles...");
  const MINTER_ROLE = await carbonCredit.MINTER_ROLE();
  const tx1 = await carbonCredit.grantRole(MINTER_ROLE, carbonRegistryAddress);
  await tx1.wait();
  console.log("✅ Granted MINTER role to Carbon Registry");

  // Get network info
  const network = await ethers.provider.getNetwork();
  const networkName = network.name;
  const chainId = Number(network.chainId);

  // Prepare deployment info
  const deploymentInfo = {
    network: {
      name: networkName,
      chainId: chainId,
      explorer: chainId === 80002 ? "https://www.oklink.com/amoy" : "https://mumbai.polygonscan.com"
    },
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      carbonCredit: {
        address: carbonCreditAddress,
        name: "CarbonCredit",
        symbol: "BCCT",
        fullName: "Blue Carbon Credit Token"
      },
      carbonRegistry: {
        address: carbonRegistryAddress,
        name: "CarbonRegistry"
      },
      carbonCreditNFT: {
        address: carbonCreditNFTAddress,
        name: "CarbonCreditNFT",
        symbol: "BCCC",
        fullName: "Blue Carbon Credit Certificate"
      }
    },
    roles: {
      admin: deployer.address,
      minter: carbonRegistryAddress
    }
  };

  // Save deployment info
  const deploymentPath = path.join(__dirname, "..", "deployments", `${networkName}-${chainId}.json`);
  const deploymentsDir = path.dirname(deploymentPath);
  
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }
  
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
  console.log(`\n💾 Deployment info saved to: ${deploymentPath}`);

  // Update contract info for frontend
  const contractInfoPath = path.join(__dirname, "..", "src", "contracts", "contractInfo.js");
  const contractInfo = `// Auto-generated contract information
export const CONTRACTS = {
  CarbonCredit: {
    address: "${carbonCreditAddress}",
    abi: require("../../artifacts/contracts/CarbonCredit.sol/CarbonCredit.json").abi
  },
  CarbonRegistry: {
    address: "${carbonRegistryAddress}",
    abi: require("../../artifacts/contracts/CarbonRegistry.sol/CarbonRegistry.json").abi
  },
  CarbonCreditNFT: {
    address: "${carbonCreditNFTAddress}",
    abi: require("../../artifacts/contracts/CarbonCreditNFT.sol/CarbonCreditNFT.json").abi
  }
};

export const NETWORK = {
  name: "${networkName}",
  chainId: ${chainId},
  explorer: "${deploymentInfo.network.explorer}"
};
`;

  fs.writeFileSync(contractInfoPath, contractInfo);
  console.log(`\n📝 Contract info updated for frontend: ${contractInfoPath}`);

  // Verify contracts (optional - requires API keys)
  console.log("\n🔍 Contract verification (optional)...");
  try {
    console.log("To verify contracts, run:");
    console.log(`npx hardhat verify --network ${networkName} ${carbonCreditAddress} "Blue Carbon Credit Token" "BCCT" "${deployer.address}"`);
    console.log(`npx hardhat verify --network ${networkName} ${carbonRegistryAddress} "${carbonCreditAddress}" "${deployer.address}"`);
    console.log(`npx hardhat verify --network ${networkName} ${carbonCreditNFTAddress} "Blue Carbon Credit Certificate" "BCCC" "${deployer.address}"`);
  } catch (error) {
    console.log("Verification commands prepared above");
  }

  console.log("\n🎉 Deployment completed successfully!");
  console.log("\n📋 Summary:");
  console.log(`Network: ${networkName} (Chain ID: ${chainId})`);
  console.log(`Deployer: ${deployer.address}`);
  console.log(`Carbon Credit Token: ${carbonCreditAddress}`);
  console.log(`Carbon Registry: ${carbonRegistryAddress}`);
  console.log(`Carbon Credit NFT: ${carbonCreditNFTAddress}`);
  console.log(`\n🔗 Explorer: ${deploymentInfo.network.explorer}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
