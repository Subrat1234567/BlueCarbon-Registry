const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Starting BlueCarbon Registry deployment...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  // Deploy CarbonCredit ERC-20 token
  console.log("\n📄 Deploying CarbonCredit ERC-20 token...");
  const CarbonCredit = await ethers.getContractFactory("CarbonCredit");
  const carbonCredit = await CarbonCredit.deploy(
    "BlueCarbon Credit Token",
    "BCT",
    deployer.address
  );
  await carbonCredit.waitForDeployment();
  const carbonCreditAddress = await carbonCredit.getAddress();
  console.log("✅ CarbonCredit deployed to:", carbonCreditAddress);

  // Deploy CarbonRegistry
  console.log("\n📋 Deploying CarbonRegistry...");
  const CarbonRegistry = await ethers.getContractFactory("CarbonRegistry");
  const carbonRegistry = await CarbonRegistry.deploy(deployer.address);
  await carbonRegistry.waitForDeployment();
  const carbonRegistryAddress = await carbonRegistry.getAddress();
  console.log("✅ CarbonRegistry deployed to:", carbonRegistryAddress);

  // Deploy CarbonCreditNFT
  console.log("\n🎨 Deploying CarbonCreditNFT...");
  const CarbonCreditNFT = await ethers.getContractFactory("CarbonCreditNFT");
  const carbonCreditNFT = await CarbonCreditNFT.deploy(deployer.address);
  await carbonCreditNFT.waitForDeployment();
  const carbonCreditNFTAddress = await carbonCreditNFT.getAddress();
  console.log("✅ CarbonCreditNFT deployed to:", carbonCreditNFTAddress);

  // Get network information
  const network = await ethers.provider.getNetwork();
  const networkName = network.name === "unknown" ? "hardhat" : network.name;
  const chainId = network.chainId.toString();

  // Prepare contract info
  const contractInfo = {
    network: {
      name: networkName,
      chainId: chainId,
      rpcUrl: network.rpcUrl || "unknown"
    },
    deployer: {
      address: deployer.address,
      balance: (await deployer.getBalance()).toString()
    },
    contracts: {
      CarbonCredit: {
        address: carbonCreditAddress,
        name: "BlueCarbon Credit Token",
        symbol: "BCT",
        type: "ERC20"
      },
      CarbonRegistry: {
        address: carbonRegistryAddress,
        name: "Carbon Registry",
        type: "Registry"
      },
      CarbonCreditNFT: {
        address: carbonCreditNFTAddress,
        name: "BlueCarbon Credit NFT",
        symbol: "BCC",
        type: "ERC721"
      }
    },
    deployment: {
      timestamp: new Date().toISOString(),
      blockNumber: await ethers.provider.getBlockNumber(),
      gasUsed: {
        CarbonCredit: "Estimated",
        CarbonRegistry: "Estimated",
        CarbonCreditNFT: "Estimated"
      }
    }
  };

  // Save contract info to file
  const contractsDir = path.join(__dirname, "..", "src", "contracts");
  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
  }

  const contractInfoPath = path.join(contractsDir, "contractInfo.js");
  const contractInfoContent = `// Auto-generated contract information
// Generated on: ${new Date().toISOString()}
// Network: ${networkName} (Chain ID: ${chainId})

export const CONTRACTS = ${JSON.stringify(contractInfo, null, 2)};

export default CONTRACTS;
`;

  fs.writeFileSync(contractInfoPath, contractInfoContent);
  console.log("\n💾 Contract info saved to:", contractInfoPath);

  // Save to backend contracts directory
  const backendContractsDir = path.join(__dirname, "..", "backend", "src", "contracts");
  if (!fs.existsSync(backendContractsDir)) {
    fs.mkdirSync(backendContractsDir, { recursive: true });
  }

  const backendContractInfoPath = path.join(backendContractsDir, "contractInfo.js");
  fs.writeFileSync(backendContractInfoPath, contractInfoContent);
  console.log("💾 Contract info saved to backend:", backendContractInfoPath);

  // Create environment variables file
  const envContent = `# BlueCarbon Registry Contract Addresses
# Generated on: ${new Date().toISOString()}
# Network: ${networkName} (Chain ID: ${chainId})

CARBON_CREDIT_CONTRACT_ADDRESS=${carbonCreditAddress}
CARBON_REGISTRY_CONTRACT_ADDRESS=${carbonRegistryAddress}
CARBON_CREDIT_NFT_CONTRACT_ADDRESS=${carbonCreditNFTAddress}

# Network Configuration
NETWORK_NAME=${networkName}
CHAIN_ID=${chainId}
`;

  const envPath = path.join(__dirname, "..", ".env.contracts");
  fs.writeFileSync(envPath, envContent);
  console.log("📝 Environment variables saved to:", envPath);

  // Display deployment summary
  console.log("\n🎉 Deployment Summary:");
  console.log("====================");
  console.log(`Network: ${networkName} (Chain ID: ${chainId})`);
  console.log(`Deployer: ${deployer.address}`);
  console.log(`Deployer Balance: ${ethers.formatEther(await deployer.getBalance())} ETH`);
  console.log("\n📋 Contract Addresses:");
  console.log(`CarbonCredit (ERC-20): ${carbonCreditAddress}`);
  console.log(`CarbonRegistry: ${carbonRegistryAddress}`);
  console.log(`CarbonCreditNFT (ERC-721): ${carbonCreditNFTAddress}`);

  // Verify contracts on block explorer (if not local network)
  if (networkName !== "hardhat" && networkName !== "localhost") {
    console.log("\n🔍 Verification Instructions:");
    console.log("Run the following commands to verify contracts on block explorer:");
    console.log(`npx hardhat verify --network ${networkName} ${carbonCreditAddress} "BlueCarbon Credit Token" "BCT" "${deployer.address}"`);
    console.log(`npx hardhat verify --network ${networkName} ${carbonRegistryAddress} "${deployer.address}"`);
    console.log(`npx hardhat verify --network ${networkName} ${carbonCreditNFTAddress} "${deployer.address}"`);
  }

  console.log("\n✅ BlueCarbon Registry deployment completed successfully!");
  console.log("\n📚 Next Steps:");
  console.log("1. Update your frontend to use the new contract addresses");
  console.log("2. Configure your backend with the contract addresses");
  console.log("3. Test the contracts with sample data");
  console.log("4. Deploy to mainnet when ready");

  return contractInfo;
}

// Handle errors
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
