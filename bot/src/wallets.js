const evmAddressPattern = /^0x[a-fA-F0-9]{40}$/;

function isValidEvmAddress(address) {
  return evmAddressPattern.test(address);
}

function normalizeEvmAddress(address) {
  return address.toLowerCase();
}

module.exports = {
  isValidEvmAddress,
  normalizeEvmAddress,
};

