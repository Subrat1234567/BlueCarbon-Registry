const axios = require('axios');

// Supports Pinata; set PINATA_JWT or PINATA_API_KEY/PINATA_API_SECRET in env
async function pinFileToIPFS(fileBuffer, fileName = 'file') {
  const pinataJwt = process.env.PINATA_JWT;
  const apiKey = process.env.PINATA_API_KEY;
  const apiSecret = process.env.PINATA_API_SECRET;

  if (!pinataJwt && !(apiKey && apiSecret)) {
    throw new Error('Pinata credentials missing (set PINATA_JWT or PINATA_API_KEY/PINATA_API_SECRET)');
  }

  const formData = new (require('form-data'))();
  formData.append('file', fileBuffer, { filename: fileName });
  const pinataOptions = JSON.stringify({ cidVersion: 1 });
  const pinataMetadata = JSON.stringify({ name: fileName });
  formData.append('pinataOptions', pinataOptions);
  formData.append('pinataMetadata', pinataMetadata);

  const headers = formData.getHeaders(
    pinataJwt
      ? { Authorization: `Bearer ${pinataJwt}` }
      : { pinata_api_key: apiKey, pinata_secret_api_key: apiSecret }
  );

  const res = await axios.post('https://api.pinata.cloud/pinning/pinFileToIPFS', formData, { headers, maxBodyLength: Infinity });
  if (!res.data || !res.data.IpfsHash) throw new Error('Failed to pin file');
  return res.data.IpfsHash;
}

module.exports = { pinFileToIPFS };


