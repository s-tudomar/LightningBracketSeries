import { bytesToHex, getAddress } from 'viem';
import type { Address } from 'viem';

declare global {
  interface Window {
    RelayerSDK?: any;
    relayerSDK?: any;
    ethereum?: any;
    okxwallet?: any;
  }
}

let fheInstance: any = null;
let initPromise: Promise<any> | null = null;

/**
 * Get SDK from window (loaded via static script tag in HTML)
 * SDK 0.3.0-5 is loaded via static script tag in index.html
 */
const getSDK = (): any => {
  if (typeof window === 'undefined') {
    throw new Error('FHE SDK requires browser environment');
  }

  // Check for both uppercase and lowercase versions
  const sdk = window.RelayerSDK || window.relayerSDK;

  if (!sdk) {
    throw new Error('RelayerSDK not loaded. Please ensure the script tag is in your HTML.');
  }

  return sdk;
};

/**
 * Get Ethereum provider from multiple sources (supporting different wallets)
 */
const getProvider = () => window.ethereum || window.okxwallet?.provider || window.okxwallet;

/**
 * Initialize FHE instance (singleton pattern with promise caching)
 */
export async function initializeFHE(provider?: any) {
  if (fheInstance) {
    console.log('[FHE] ♻️ Using existing FHE instance');
    return fheInstance;
  }

  if (initPromise) {
    console.log('[FHE] ⏳ Waiting for existing initialization...');
    return initPromise;
  }

  initPromise = (async () => {
    try {
      console.log('[FHE] 🚀 Initializing FHE SDK...');

      const sdk = getSDK();
      const { initSDK, createInstance, SepoliaConfig } = sdk;

      console.log('[FHE] 🔧 SDK found, calling initSDK()...');
      await initSDK();
      console.log('[FHE] ✅ SDK initialized');

      const networkProvider = provider || getProvider();
      if (!networkProvider) {
        throw new Error('No Ethereum provider found. Please connect your wallet first.');
      }

      console.log('[FHE] 🏗️ Creating FHE instance for Sepolia...');
      console.log('[FHE] 📋 Provider info:', {
        type: networkProvider.constructor?.name,
        isMetaMask: networkProvider.isMetaMask,
        chainId: networkProvider.chainId
      });

      const config = { ...SepoliaConfig, network: networkProvider };

      console.log('[FHE] 📞 Calling createInstance with config...');
      fheInstance = await createInstance(config);
      console.log('[FHE] ✅ FHE instance created successfully!');

      return fheInstance;
    } catch (error) {
      console.error('[FHE] ❌ Initialization failed:', error);
      initPromise = null; // Reset promise on error so we can retry
      throw error;
    }
  })();

  return initPromise;
}

/**
 * Get FHE instance if it exists
 */
export const getFHEInstance = (): any => {
  return fheInstance;
};

/**
 * Check if FHE is ready
 */
export const isFheReady = (): boolean => {
  return fheInstance !== null;
};

/**
 * Encrypt a weight value for bracket series
 * @param weight Weight value to encrypt (1-100)
 * @param contractAddress Contract address
 * @param userAddress User's wallet address
 * @returns Encrypted handle and proof
 */
export async function encryptWeight(
  weight: number,
  contractAddress: Address,
  userAddress: Address
): Promise<{
  encryptedHandle: `0x${string}`;
  proof: `0x${string}`;
}> {
  console.log('[FHE] 🔐 Starting weight encryption...');
  console.log('[FHE] 📊 Input:', { weight, contractAddress, userAddress });

  if (weight < 1 || weight > 100) {
    throw new Error('Weight must be between 1 and 100');
  }

  // Ensure FHE is initialized
  if (!isFheReady()) {
    console.log('[FHE] ⚠️ FHE not initialized, initializing now...');
    await initializeFHE(getProvider());
  }

  const instance = getFHEInstance();
  if (!instance) {
    throw new Error('FHE SDK not initialized');
  }

  try {
    console.log('[FHE] 📝 Creating encrypted input for weight...');
    const contractAddr = getAddress(contractAddress);
    const userAddr = getAddress(userAddress);

    const input = instance.createEncryptedInput(contractAddr, userAddr);
    input.add64(BigInt(weight));
    const { handles, inputProof } = await input.encrypt();

    const encryptedHandle = bytesToHex(handles[0]) as `0x${string}`;
    const proof = bytesToHex(inputProof) as `0x${string}`;

    console.log('[FHE] ✅ Weight encrypted successfully!');
    console.log('[FHE] 📏 Handle length:', encryptedHandle.length);
    console.log('[FHE] 📏 Proof length:', proof.length);

    return {
      encryptedHandle,
      proof,
    };
  } catch (error) {
    console.error('[FHE] ❌ Encryption failed:', error);
    throw new Error(`Failed to encrypt weight: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Decrypt exposure values using FHE SDK
 * @param handles Array of 3 ciphertext handles [apex, surge, drift]
 * @returns Decrypted values and proof
 */
export async function decryptExposures(
  handles: readonly [`0x${string}`, `0x${string}`, `0x${string}`]
): Promise<{
  clearExposures: `0x${string}`;
  decryptionProof: `0x${string}`;
}> {
  console.log('[FHE] 🔓 Starting exposure decryption...');
  console.log('[FHE] 📊 Handles:', handles);

  // Ensure FHE is initialized
  if (!isFheReady()) {
    console.log('[FHE] ⚠️ FHE not initialized, initializing now...');
    await initializeFHE(getProvider());
  }

  const instance = getFHEInstance();
  if (!instance) {
    throw new Error('FHE SDK not initialized');
  }

  try {
    console.log('[FHE] 🔍 Requesting decryption from Gateway...');

    // Get decrypted values and proof from the Gateway
    const { decryptedValues, signatures } = await instance.getDecryption(handles);

    console.log('[FHE] ✅ Decrypted values:', decryptedValues);

    // Convert to uint64 array and ABI encode
    const apex = BigInt(decryptedValues[0]);
    const surge = BigInt(decryptedValues[1]);
    const drift = BigInt(decryptedValues[2]);

    // ABI encode the three uint64 values
    const { encodeAbiParameters } = await import('viem');
    const clearExposures = encodeAbiParameters(
      [{ type: 'uint64' }, { type: 'uint64' }, { type: 'uint64' }],
      [apex, surge, drift]
    ) as `0x${string}`;

    // Convert signatures to bytes
    const decryptionProof = bytesToHex(signatures) as `0x${string}`;

    console.log('[FHE] ✅ Exposure decryption successful!');
    console.log('[FHE] 📊 Cleartext:', { apex, surge, drift });
    console.log('[FHE] 📏 Proof length:', decryptionProof.length);

    return {
      clearExposures,
      decryptionProof,
    };
  } catch (error) {
    console.error('[FHE] ❌ Decryption failed:', error);
    throw new Error(`Failed to decrypt exposures: ${error instanceof Error ? error.message : String(error)}`);
  }
}
