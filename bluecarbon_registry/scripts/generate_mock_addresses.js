const fs = require('fs');
const path = require('path');

// Generate mock addresses for development
const mockAddresses = {
  CarbonCredit: '0x1234567890123456789012345678901234567890',
  CarbonRegistry: '0x2345678901234567890123456789012345678901'
};

function writeFrontendConfig(address, networkName) {
  const outDir = path.join(__dirname, '..', 'src', 'contracts');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const infoJs = `// Auto-generated mock addresses for development
export const CONTRACTS = {
  CarbonCredit: {
    address: '${address}',
    network: '${networkName}'
  }
};
`;
  fs.writeFileSync(path.join(outDir, 'contractInfo.js'), infoJs);
}

function upsertEnvVar(envPath, key, value) {
  let content = '';
  if (fs.existsSync(envPath)) {
    content = fs.readFileSync(envPath, 'utf8');
  }
  const line = `${key}=${value}`;
  if (content.includes(`${key}=`)) {
    content = content.replace(new RegExp(`^${key}=.*$`, 'm'), line);
  } else {
    content = content.trimEnd() + `\n${line}\n`;
  }
  fs.writeFileSync(envPath, content, 'utf8');
}

async function main() {
  console.log('Generating mock contract addresses for development...');
  
  // Update frontend config
  writeFrontendConfig(mockAddresses.CarbonCredit, 'hardhat');
  console.log('Updated src/contracts/contractInfo.js');

  // Update backend .env
  const backendEnvPath = path.join(__dirname, '..', 'backend', '.env');
  upsertEnvVar(backendEnvPath, 'CARBON_CREDIT_CONTRACT_ADDRESS', mockAddresses.CarbonCredit);
  upsertEnvVar(backendEnvPath, 'CARBON_REGISTRY_CONTRACT_ADDRESS', mockAddresses.CarbonRegistry);
  console.log('Updated backend/.env with contract addresses');
  
  console.log('\nContract Addresses:');
  console.log(`CarbonCredit: ${mockAddresses.CarbonCredit}`);
  console.log(`CarbonRegistry: ${mockAddresses.CarbonRegistry}`);
  console.log('\nNote: These are mock addresses for development. Replace with real addresses when deploying to testnet/mainnet.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
