# ⚡ Lightning Bracket Series

<div align="center">

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Solidity](https://img.shields.io/badge/Solidity-^0.8.24-363636?logo=solidity)
![fhEVM](https://img.shields.io/badge/fhEVM-0.9.1-purple)
![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4.5-3178C6?logo=typescript)

**A decentralized, privacy-preserving three-tier bracket tournament system powered by Zama's fhEVM**

[Live Demo](https://lightning-bracket-series-9ey1wtbvx-songsus-projects.vercel.app) | [Documentation](#documentation) | [Architecture](#architecture)

</div>

---

## 📖 Table of Contents

- [Overview](#overview)
- [Core Concepts](#core-concepts)
- [Game Mechanics](#game-mechanics)
- [Technical Architecture](#technical-architecture)
- [Smart Contract Design](#smart-contract-design)
- [Frontend Implementation](#frontend-implementation)
- [Privacy Features (FHE)](#privacy-features-fhe)
- [User Guide](#user-guide)
- [Developer Guide](#developer-guide)
- [Security Considerations](#security-considerations)
- [Roadmap](#roadmap)

---

## 🎯 Overview

**Lightning Bracket Series** is a fully decentralized, rapid tournament platform where participants compete across three strategic tiers (Apex, Surge, Drift) using **encrypted weight commitments**. Built on Zama's fhEVM (Fully Homomorphic Encryption Virtual Machine), the system ensures complete privacy of participant strategies until the reveal phase, creating a fair and transparent gaming experience.

### Key Features

✅ **Privacy-First Design** - All weights encrypted using FHE, revealed only through cryptographic proofs
✅ **Permissionless Creation** - Anyone can create tournament series with custom parameters
✅ **Automated Settlement** - Smart contract-driven prize distribution with no centralized oracle
✅ **Fair Randomization** - Blockhash-based tie resolution for truly random outcomes
✅ **Self-Service Decryption** - Player-initiated reveal process following fhEVM 0.9.1 standards
✅ **Refund Protection** - Automatic refunds if winning tier has no participants

---

## 🧠 Core Concepts

### Three-Tier Bracket System

```
┌─────────────────────────────────────────────────────┐
│                  TOURNAMENT LIFECYCLE               │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    │
│  │   APEX   │    │  SURGE   │    │  DRIFT   │    │
│  │  (Tier 0)│    │ (Tier 1) │    │ (Tier 2) │    │
│  └────┬─────┘    └────┬─────┘    └────┬─────┘    │
│       │               │               │           │
│       │  Players choose strategy tier  │           │
│       └───────────┬───────────────────┘           │
│                   │                                │
│       ┌───────────▼───────────┐                   │
│       │  Encrypted Weights    │                   │
│       │  Σ(euint64) per tier  │                   │
│       └───────────┬───────────┘                   │
│                   │                                │
│       ┌───────────▼───────────┐                   │
│       │   Lock Time Reached   │                   │
│       └───────────┬───────────┘                   │
│                   │                                │
│       ┌───────────▼───────────┐                   │
│       │  Reveal & Decrypt     │                   │
│       │  (Player-Initiated)   │                   │
│       └───────────┬───────────┘                   │
│                   │                                │
│       ┌───────────▼───────────┐                   │
│       │  Compare Exposures    │                   │
│       │  Winner = Max(Σ)      │                   │
│       └───────────┬───────────┘                   │
│                   │                                │
│       ┌───────────▼───────────┐                   │
│       │  Prize Distribution   │                   │
│       │  or Refund (if push)  │                   │
│       └───────────────────────┘                   │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Terminology

| Term | Definition |
|------|------------|
| **Series** | A complete tournament instance with defined parameters (entry fee, duration, lock time) |
| **Tier** | One of three strategic choices: Apex (0), Surge (1), or Drift (2) |
| **Weight** | Encrypted numerical value (1-100) representing a player's commitment to their chosen tier |
| **Exposure** | Sum of all encrypted weights for a specific tier (Σ weights) |
| **Lock Time** | Timestamp after which no more entries/adjustments are allowed |
| **Reveal Phase** | Period when encrypted exposures are decrypted via FHE proofs |
| **Settlement** | Final calculation determining the winning tier and prize distribution |
| **Push** | Automatic refund scenario when winning tier has zero participants |

---

## 🎮 Game Mechanics

### 1. Series Creation

Any user can create a new tournament series by calling `createReplicaSeries()`:

```solidity
function createReplicaSeries(
    string calldata seriesId,      // Unique identifier (e.g., "lightning-week-42")
    string calldata headline,      // Display name
    uint256 entryFee,              // Min: 0.00035 ETH
    uint256 duration               // 10 min - 72 hours
) external
```

**Constraints:**
- Entry fee ≥ 0.00035 ETH
- Duration: 10 minutes to 72 hours
- Series ID must be unique

**On-Chain Effects:**
- Initializes three `euint64` exposure ciphers (one per tier)
- Sets lock time = `block.timestamp + duration`
- Creates empty player array
- Emits `SeriesCreated` event

### 2. Entering a Series

Players submit encrypted weights to their chosen tier:

```solidity
function enterReplicaSeries(
    string calldata seriesId,
    uint8 tier,                    // 0=Apex, 1=Surge, 2=Drift
    externalEuint64 encryptedWeight,  // FHE-encrypted weight (1-100)
    bytes calldata proof           // ZK proof of encryption
) external payable
```

**Process Flow:**

```mermaid
sequenceDiagram
    participant User
    participant Frontend (fhEVM SDK)
    participant Smart Contract
    participant FHE Coprocessor

    User->>Frontend (fhEVM SDK): Input weight (1-100)
    Frontend (fhEVM SDK)->>Frontend (fhEVM SDK): Encrypt using FHE.createEncryptedInput()
    Frontend (fhEVM SDK)->>User: Return encryptedWeight + proof
    User->>Smart Contract: enterReplicaSeries(tier, encryptedWeight, proof)
    Smart Contract->>FHE Coprocessor: FHE.add(existingExposure, weight)
    FHE Coprocessor-->>Smart Contract: Updated exposure cipher
    Smart Contract->>Smart Contract: Record entry, add to prize pool
    Smart Contract-->>User: EntryPlaced event
```

**Validation:**
- Must pay exact entry fee
- Series must not be locked
- User cannot enter twice (use `adjustReplicaEntry` instead)
- Tier must be 0, 1, or 2

### 3. Adjusting Entry

Before lock time, players can change tier or weight:

```solidity
function adjustReplicaEntry(
    string calldata seriesId,
    uint8 newTier,
    externalEuint64 newEncryptedWeight,
    bytes calldata proof
) external
```

**Mechanism:**
- Old weight is **subtracted** from old tier using `FHE.sub()`
- New weight is **added** to new tier using `FHE.add()`
- No additional payment required

### 4. Reveal Phase (Player-Initiated Decryption)

After lock time, anyone can initiate exposure reveal:

#### Step 4.1: Request Reveal
```solidity
function requestReplicaExposureReveal(string calldata seriesId) external
```

**Process:**
1. Calls `FHE.makePubliclyDecryptable()` on all three tier exposures
2. Returns ciphertext handles as event parameters
3. Emits `ExposureRevealRequested(apexHandle, surgeHandle, driftHandle)`

#### Step 4.2: Submit Decrypted Values
```solidity
function submitReplicaExposureReveal(
    string calldata seriesId,
    bytes calldata clearExposures,     // abi.encode(apex, surge, drift)
    bytes calldata decryptionProof     // Cryptographic proof
) external
```

**Verification:**
- Uses `FHE.checkSignatures()` to verify proof authenticity
- Prevents replay attacks via `revealBySeries[seriesId].pending` flag
- Stores revealed values in `TierStat.revealedExposure`

**Frontend Auto-Reveal Flow:**

```typescript
// Automated in frontend using useAutoReveal hook
const { autoReveal } = useAutoReveal(seriesId);

// 1. Request reveal (gets handles from event logs)
// 2. Decrypt using fhEVM SDK: instance.getDecryption(handles)
// 3. Submit cleartext + proof automatically
await autoReveal();
```

### 5. Settlement

After exposures are revealed, anyone can settle the series:

```solidity
function settleReplicaSeries(string calldata seriesId) external
```

**Winner Determination Logic:**

```solidity
// Find tier with maximum exposure
uint64 maxExposure = revealedExposures[0];
uint8 winningTier = 0;

for (uint8 i = 1; i < 3; i++) {
    if (revealedExposures[i] > maxExposure) {
        maxExposure = revealedExposures[i];
        winningTier = i;
    } else if (revealedExposures[i] == maxExposure) {
        // Tie-breaker: Use blockhash for randomness
        uint256 rand = uint256(blockhash(block.number - 1)) % 2;
        if (rand == 1) winningTier = i;
    }
}

// Check for push scenario
if (series.tiers[winningTier].entrants == 0) {
    series.pushAll = true;  // Everyone gets refund
}
```

### 6. Prize/Refund Claims

**Claim Prize (Winners):**
```solidity
function claimReplicaPrize(string calldata seriesId) external
```
- Only callable by players in winning tier
- Prize = `prizePool / winnerCount`

**Claim Refund (Push Scenario):**
```solidity
function claimReplicaRefund(string calldata seriesId) external
```
- Callable when `pushAll = true`
- Refund = original entry fee

---

## 🏗️ Technical Architecture

### System Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                           │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐ │
│  │  Series    │  │   Series   │  │   Learn    │  │   Wallet   │ │
│  │   List     │  │   Detail   │  │    Page    │  │  Connect   │ │
│  └──────┬─────┘  └──────┬─────┘  └────────────┘  └──────┬─────┘ │
│         │                │                               │        │
└─────────┼────────────────┼───────────────────────────────┼────────┘
          │                │                               │
          │                │                               │
┌─────────▼────────────────▼───────────────────────────────▼────────┐
│                    FRONTEND LAYER (React + TypeScript)            │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │                    State Management (Zustand)                │ │
│  └──────────────────────────────────────────────────────────────┘ │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  Web3 Integration (Wagmi + RainbowKit + Viem)               │ │
│  └──────────────────────────────────────────────────────────────┘ │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  FHE SDK Integration (Encryption/Decryption)                │ │
│  │  - encryptWeight()      - decryptExposures()                │ │
│  │  - createEncryptedInput() - getFHEInstance()                │ │
│  └──────────────────────────────────────────────────────────────┘ │
└───────────────────────────────┬────────────────────────────────────┘
                                │
                                │ JSON-RPC / WebSocket
                                │
┌───────────────────────────────▼────────────────────────────────────┐
│                     BLOCKCHAIN LAYER (Ethereum)                    │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │          LightningBracketSeries.sol (Main Contract)          │ │
│  │                                                               │ │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │ │
│  │  │  Series     │  │   Entry     │  │   Reveal    │          │ │
│  │  │ Management  │  │ Management  │  │  Management │          │ │
│  │  └─────────────┘  └─────────────┘  └─────────────┘          │ │
│  │                                                               │ │
│  │  Dependencies:                                                │ │
│  │  - @fhevm/solidity (FHE operations)                          │ │
│  │  - ZamaEthereumConfig (Network config)                       │ │
│  └──────────────────────────────────────────────────────────────┘ │
└───────────────────────────────┬────────────────────────────────────┘
                                │
                                │ FHE Coprocessor API
                                │
┌───────────────────────────────▼────────────────────────────────────┐
│                    FHE COPROCESSOR LAYER (Zama)                    │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │             Fully Homomorphic Encryption Engine              │ │
│  │                                                               │ │
│  │  • Encrypted Addition: FHE.add(euint64, euint64)            │ │
│  │  • Encrypted Subtraction: FHE.sub(euint64, euint64)         │ │
│  │  • Public Decryption: FHE.makePubliclyDecryptable()         │ │
│  │  • Signature Verification: FHE.checkSignatures()            │ │
│  │                                                               │ │
│  │  Storage: euint64 (64-bit encrypted unsigned integers)      │ │
│  └──────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────┘
```

### Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                    ENTRY SUBMISSION FLOW                            │
└─────────────────────────────────────────────────────────────────────┘

User Input (Weight: 50)
    │
    ▼
Frontend: FHE.createEncryptedInput()
    │
    ├─► Encrypt(50) → encryptedWeight (euint64)
    └─► Generate ZK Proof → proof (bytes)
    │
    ▼
Smart Contract: enterReplicaSeries()
    │
    ├─► Verify proof validity
    ├─► FHE.add(tiers[tier].exposureCipher, encryptedWeight)
    ├─► Store in entries[seriesId][msg.sender]
    └─► Increment entrants count
    │
    ▼
Event: EntryPlaced(seriesId, player, tier)
    │
    ▼
Frontend: Update UI (participant list, tier stats)


┌─────────────────────────────────────────────────────────────────────┐
│                    REVEAL & SETTLEMENT FLOW                         │
└─────────────────────────────────────────────────────────────────────┘

Lock Time Reached
    │
    ▼
Anyone: requestReplicaExposureReveal()
    │
    ├─► FHE.makePubliclyDecryptable(apexCipher)
    ├─► FHE.makePubliclyDecryptable(surgeCipher)
    └─► FHE.makePubliclyDecryptable(driftCipher)
    │
    ▼
Event: ExposureRevealRequested(handles[3])
    │
    ▼
Frontend: Auto-Reveal Process
    │
    ├─► Extract handles from event logs
    ├─► instance.getDecryption(handles) → clearValues + signatures
    ├─► ABI encode: abi.encode(apex, surge, drift)
    └─► submitReplicaExposureReveal(clearExposures, proof)
    │
    ▼
Smart Contract: Verification
    │
    ├─► FHE.checkSignatures(handles, clearExposures, proof)
    ├─► Store revealedExposure[0] = apex, [1] = surge, [2] = drift
    └─► Set exposuresReady = true
    │
    ▼
Anyone: settleReplicaSeries()
    │
    ├─► Compare revealedExposure[0..2]
    ├─► Determine winningTier (max exposure)
    ├─► Check if push scenario (entrants == 0)
    └─► Calculate prize distribution
    │
    ▼
Winners: claimReplicaPrize()
    │
    └─► Transfer: prizePool / winnerCount
```

---

## 📜 Smart Contract Design

### Contract Dependencies

```json
{
  "dependencies": {
    "@fhevm/solidity": "^0.9.1",        // FHE operations library
    "dotenv": "^16.4.5",                 // Environment variables
    "ethers": "^6.13.4"                  // Ethereum interactions
  },
  "devDependencies": {
    "@fhevm/hardhat-plugin": "^0.3.0-1", // Hardhat integration
    "@fhevm/mock-utils": "^0.3.0-1",     // Testing utilities
    "@nomicfoundation/hardhat-ethers": "^3.0.0",
    "@nomicfoundation/hardhat-toolbox": "^4.0.0",
    "hardhat": "^2.19.0"
  }
}
```

### Core Data Structures

```solidity
// Tier statistics combining encrypted and revealed data
struct TierStat {
    euint64 exposureCipher;      // Encrypted sum of all weights
    uint64 revealedExposure;     // Decrypted exposure (post-reveal)
    uint256 entrants;            // Number of participants
}

// Series state machine
struct Series {
    bool exists;                 // Initialization flag
    string headline;             // Display title
    uint256 entryFee;           // Required payment (≥ 0.00035 ETH)
    uint256 lockTime;           // Timestamp when entries close
    uint256 prizePool;          // Total accumulated funds
    bool cancelled;             // Emergency cancellation flag
    bool exposuresReady;        // True after reveal submitted
    bool settled;               // True after settlement
    bool pushAll;               // True if winning tier has 0 entrants
    uint8 winningTier;          // 0=Apex, 1=Surge, 2=Drift
    uint256 winnerCount;        // Number of winners
    TierStat[3] tiers;          // Apex, Surge, Drift stats
    address[] players;          // All participants
}

// Player entry tracking
struct Entry {
    bool exists;                // Participation flag
    bool claimed;               // Prize/refund claimed flag
    uint8 tier;                 // Chosen tier (0-2)
    euint64 weightCipher;       // Encrypted weight commitment
}

// Reveal request tracking (prevents replay attacks)
struct RevealRequest {
    bytes32[3] handles;         // Ciphertext handles from makePubliclyDecryptable
    bool pending;               // True if reveal requested but not submitted
}
```

### State Machine Diagram

```
┌──────────────┐
│  NON-EXISTENT│
└──────┬───────┘
       │ createReplicaSeries()
       │
       ▼
┌──────────────┐
│     OPEN     │◄──┐
│ (accepting   │   │ adjustReplicaEntry()
│  entries)    │   │
└──────┬───────┘   │
       │           │
       │ block.timestamp >= lockTime
       │
       ▼
┌──────────────┐
│    LOCKED    │
│ (no entries) │
└──────┬───────┘
       │ requestReplicaExposureReveal()
       │
       ▼
┌──────────────┐
│REVEAL PENDING│
│(waiting for  │
│ decryption)  │
└──────┬───────┘
       │ submitReplicaExposureReveal()
       │
       ▼
┌──────────────┐
│EXPOSURES READY│
│(can settle)  │
└──────┬───────┘
       │ settleReplicaSeries()
       │
       ▼
┌──────────────┐
│   SETTLED    │
│              │
└──────┬───────┘
       │
       ├─► [winnerCount > 0] → claimReplicaPrize()
       │
       └─► [pushAll = true] → claimReplicaRefund()
```

### Key Functions Reference

| Function | Access | Gas Estimate | Description |
|----------|--------|--------------|-------------|
| `createReplicaSeries()` | Public | ~150k | Initialize new tournament |
| `enterReplicaSeries()` | Public + Payable | ~200k | Submit encrypted entry |
| `adjustReplicaEntry()` | Public | ~180k | Change tier/weight |
| `requestReplicaExposureReveal()` | Public | ~100k | Initiate FHE decryption |
| `submitReplicaExposureReveal()` | Public | ~120k | Submit decrypted values + proof |
| `settleReplicaSeries()` | Public | ~80k | Calculate winner |
| `claimReplicaPrize()` | Public | ~60k | Winner claims share |
| `claimReplicaRefund()` | Public | ~50k | Push scenario refund |
| `getReplicaSeries()` | View | 0 | Fetch series data |
| `getReplicaTierStats()` | View | 0 | Fetch tier statistics |
| `getReplicaPlayers()` | View | 0 | Fetch participant list |

---

## 💻 Frontend Implementation

### Technology Stack

```json
{
  "framework": "React 18.3.1",
  "language": "TypeScript 5.4.5",
  "build-tool": "Vite 5.4.21",
  "web3": {
    "wallet-connector": "@rainbow-me/rainbowkit 2.1.0",
    "ethereum-client": "wagmi 2.9.9",
    "low-level": "viem 2.13.3",
    "fhe-sdk": "@fhevm/fhevmjs (via CDN)"
  },
  "ui-framework": {
    "components": "@radix-ui/* (Dialog, Dropdown, etc.)",
    "styling": "TailwindCSS 3.4.4",
    "animations": "framer-motion 10.16.5",
    "icons": "lucide-react 0.441.0"
  },
  "state-management": "zustand 4.5.5",
  "forms": "react-hook-form 7.49.3 + zod 3.23.8",
  "notifications": "sonner 1.4.41",
  "charts": "recharts 2.12.7",
  "routing": "react-router-dom 6.23.0"
}
```

### Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── SeriesList.tsx           # Tournament grid view
│   │   ├── SeriesCard.tsx           # Individual series card
│   │   ├── SeriesDetail.tsx         # Full series page (entry, reveal, claim)
│   │   ├── CreateSeriesModal.tsx    # Series creation form
│   │   └── Layout.tsx               # Navigation wrapper
│   ├── hooks/
│   │   └── useLightningHooks.ts     # Web3 contract interaction hooks
│   ├── lib/
│   │   └── fhe.ts                   # FHE encryption/decryption utilities
│   ├── constants/
│   │   └── contracts.ts             # ABI and contract address
│   ├── views/
│   │   ├── Home.tsx                 # Landing page
│   │   └── Learn.tsx                # Documentation page
│   ├── App.tsx                      # Route configuration
│   └── main.tsx                     # Application entry point
├── public/
│   └── demo.mp4                     # Demo video placeholder
├── vercel.json                      # SPA routing config
└── package.json
```

### FHE Integration (`lib/fhe.ts`)

```typescript
import { FhevmInstance } from "@fhevm/fhevmjs";

// Initialize FHE instance (cached)
export async function getFHEInstance(): Promise<FhevmInstance> {
  const instance = await createInstance({
    chainId: 8009,  // Sepolia testnet
    publicKey: "...", // Fetched from contract
    gatewayUrl: "https://gateway.sepolia.zama.ai"
  });
  return instance;
}

// Encrypt weight for entry submission
export async function encryptWeight(
  weight: number,
  contractAddress: string,
  userAddress: string
): Promise<{ encryptedHandle: string; proof: string }> {
  const instance = await getFHEInstance();
  const input = instance.createEncryptedInput(contractAddress, userAddress);

  input.add64(BigInt(weight));  // Convert to euint64
  const { handles, inputProof } = input.encrypt();

  return {
    encryptedHandle: handles[0],
    proof: inputProof
  };
}

// Decrypt exposures after reveal request
export async function decryptExposures(
  handles: readonly [string, string, string]
): Promise<{ clearExposures: string; decryptionProof: string }> {
  const instance = await getFHEInstance();

  // Request decryption from Zama gateway
  const { decryptedValues, signatures } = await instance.getDecryption(handles);

  const [apex, surge, drift] = decryptedValues;

  // ABI encode for submission
  const clearExposures = encodeAbiParameters(
    [{ type: 'uint64' }, { type: 'uint64' }, { type: 'uint64' }],
    [BigInt(apex), BigInt(surge), BigInt(drift)]
  ) as `0x${string}`;

  const decryptionProof = bytesToHex(signatures) as `0x${string}`;

  return { clearExposures, decryptionProof };
}
```

### Custom Hooks (`hooks/useLightningHooks.ts`)

```typescript
// Fetch all series IDs
export function useListSeries() {
  return useReadContract({
    address: LIGHTNING_BRACKET_SERIES_ADDRESS,
    abi: LIGHTNING_BRACKET_SERIES_ABI,
    functionName: "listReplicaSeriesIds"
  });
}

// Fetch single series details
export function useSeriesDetails(seriesId?: string) {
  return useReadContract({
    address: LIGHTNING_BRACKET_SERIES_ADDRESS,
    abi: LIGHTNING_BRACKET_SERIES_ABI,
    functionName: "getReplicaSeries",
    args: seriesId ? [seriesId] : undefined,
    query: { enabled: Boolean(seriesId) }
  });
}

// Submit entry with encrypted weight
export function useEnterSeries(seriesId: string) {
  const { address: userAddress } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const enterSeries = useCallback(
    async (tier: number, weight: number, entryFeeWei: bigint) => {
      if (!userAddress) throw new Error("Wallet not connected");

      // Encrypt weight using FHE SDK
      const { encryptedHandle, proof } = await encryptWeight(
        weight,
        LIGHTNING_BRACKET_SERIES_ADDRESS,
        userAddress
      );

      // Submit transaction
      writeContract({
        address: LIGHTNING_BRACKET_SERIES_ADDRESS,
        abi: LIGHTNING_BRACKET_SERIES_ABI,
        functionName: "enterReplicaSeries",
        args: [seriesId, tier, encryptedHandle, proof],
        value: entryFeeWei
      });
    },
    [seriesId, userAddress, writeContract]
  );

  return { enterSeries, isPending, error, hash };
}

// One-click auto-reveal (request + decrypt + submit)
export function useAutoReveal(seriesId: string) {
  const publicClient = usePublicClient();
  const { writeContract } = useWriteContract();

  const autoReveal = useCallback(async () => {
    // Step 1: Request reveal
    const requestHash = await requestRevealTx(seriesId);
    const receipt = await publicClient.waitForTransactionReceipt({ hash: requestHash });

    // Step 2: Extract handles from event logs
    const handles = extractHandlesFromEvent(receipt);

    // Step 3: Decrypt exposures
    const { clearExposures, decryptionProof } = await decryptExposures(handles);

    // Step 4: Submit reveal
    await submitRevealTx(seriesId, clearExposures, decryptionProof);
  }, [seriesId, writeContract, publicClient]);

  return { autoReveal };
}
```

### UI Features

**Transaction Notifications** (Sonner Toast):
- **Loading State**: Infinite duration with clickable Etherscan link
- **Success State**: 10s duration with green checkmark + link
- **Error State**: 8s duration with detailed error message

```typescript
// Example: Entry transaction notification
useEffect(() => {
  if (enterHash) {
    toast.loading(
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="font-semibold">Transaction Pending...</span>
        </div>
        <a
          href={`https://sepolia.etherscan.io/tx/${enterHash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-neon-cyan hover:underline"
        >
          <ExternalLink className="w-4 h-4" />
          View on Etherscan
        </a>
      </div>,
      { id: enterHash, duration: Infinity }
    );
  }
}, [enterHash]);
```

---

## 🔐 Privacy Features (FHE)

### Why Fully Homomorphic Encryption?

Traditional blockchain voting/gaming systems expose all participant choices publicly, enabling:
- Front-running attacks
- Strategy copying
- Collusion
- Unfair advantages

**FHE solves this by:**
1. ✅ Encrypting all weights at submission
2. ✅ Performing additions/subtractions **on encrypted data** (no decryption)
3. ✅ Revealing totals only after lock time via cryptographic proofs
4. ✅ Preventing any party (including contract owner) from accessing individual weights

### Encryption Lifecycle

```
┌────────────────────────────────────────────────────────────────────┐
│                    FHE ENCRYPTION LIFECYCLE                        │
└────────────────────────────────────────────────────────────────────┘

1. USER INPUT
   Weight: 75 (plaintext)

2. FRONTEND ENCRYPTION
   instance.createEncryptedInput(contractAddr, userAddr)
   → input.add64(75n)
   → encrypt()
   → encryptedWeight = "0x9a7f2e..." (euint64 ciphertext)
   → proof = "0x3c4d..." (ZK proof)

3. ON-CHAIN STORAGE
   tiers[tier].exposureCipher = FHE.add(exposureCipher, encryptedWeight)
   → Still encrypted! No plaintext exposure

4. HOMOMORPHIC OPERATIONS
   Apex: euint64(50) + euint64(75) + euint64(30) = euint64(155)
   ↑ All operations happen in encrypted domain

5. REVEAL PHASE
   FHE.makePubliclyDecryptable(exposureCipher)
   → Generates decryption handle
   → Anyone can request decryption from Zama gateway
   → Returns: cleartext=155 + cryptographic signature

6. VERIFICATION
   FHE.checkSignatures(handle, cleartext=155, signature)
   → Proves that "155" is the correct decryption
   → Prevents malicious data submission
```

### Security Guarantees

| Threat | Mitigation |
|--------|-----------|
| **Individual Weight Exposure** | Weights never leave encrypted domain until final reveal |
| **Front-Running** | Encrypted submissions prevent copycats from seeing others' choices |
| **Oracle Manipulation** | No centralized oracle; decryption via cryptographic proofs |
| **Replay Attacks** | `revealBySeries[].pending` flag prevents duplicate submissions |
| **Forgery** | `FHE.checkSignatures()` verifies proof authenticity |
| **Admin Tampering** | Contract owner has no special access to encrypted data |

### Privacy vs. Transparency Trade-off

**Private:**
- Individual participant weights (until final reveal)
- Strategic choices during entry phase

**Transparent:**
- Total number of entrants per tier (visible on-chain)
- Prize pool size (visible on-chain)
- Final exposure sums (after reveal)
- All transaction history (publicly auditable)

---

## 📚 User Guide

### For Players

#### 1️⃣ Connect Wallet
- Click "Connect Wallet" in top-right corner
- Select wallet provider (MetaMask, Coinbase, WalletConnect, etc.)
- Approve connection request
- Ensure you're on **Sepolia testnet**

#### 2️⃣ Browse Series
- View active tournaments on home page
- Check entry fee, lock time, participant count
- Click card to view detailed stats

#### 3️⃣ Enter a Series
- Choose tier: **Apex** (high risk/reward), **Surge** (balanced), or **Drift** (conservative)
- Set weight: 1-100 (represents your commitment level)
- Pay entry fee (automatically encrypted via FHE SDK)
- Wait for blockchain confirmation

#### 4️⃣ Adjust Entry (Optional)
- Before lock time, click "Adjust Entry"
- Change tier or weight
- No additional payment required

#### 5️⃣ Reveal Phase
- After lock time, anyone can click "One-Click Auto Reveal"
- System automatically:
  - Requests decryption handles from contract
  - Decrypts exposures using Zama gateway
  - Submits plaintext + proof back to contract

#### 6️⃣ Claim Prize/Refund
- After settlement:
  - **Winners**: Click "Claim Prize" to receive your share
  - **Push Scenario**: Click "Claim Refund" to get entry fee back

### For Series Creators

#### 1️⃣ Click "Initialize Series"
- Enter unique Series ID (e.g., `lightning-week-42`)
- Set headline (display name)
- Choose entry fee (minimum 0.00035 ETH)
- Set duration (10 minutes to 72 hours)

#### 2️⃣ Promote Your Series
- Share series link with participants
- Entry fee forms the prize pool
- No creator fee or platform cut

#### 3️⃣ Monitor Progress
- Track real-time participant counts per tier
- View total prize pool growth
- Check lock time countdown

---

## 🛠️ Developer Guide

### Local Development Setup

```bash
# Clone repository
git clone https://github.com/your-repo/lightning-bracket-series.git
cd lightning-bracket-series

# Install contract dependencies
npm install

# Compile contracts
npm run compile

# Run tests
npm run test

# Deploy to Sepolia
npm run deploy

# Frontend setup
cd frontend
npm install
npm run dev  # Starts on http://localhost:5206
```

### Environment Variables

```bash
# Root .env
SEPOLIA_RPC_URL=https://rpc.sepolia.org
PRIVATE_KEY=0x...
ETHERSCAN_API_KEY=...

# frontend/.env (if needed)
VITE_CONTRACT_ADDRESS=0x...
VITE_CHAIN_ID=8009
```

### Contract Deployment

```javascript
// scripts/deploy.cjs
const { ethers } = require("hardhat");

async function main() {
  const LightningBracketSeries = await ethers.getContractFactory("LightningBracketSeries");
  const contract = await LightningBracketSeries.deploy();
  await contract.deployed();

  console.log("Contract deployed to:", contract.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

### Testing

```solidity
// test/LightningBracketSeries.test.js
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("LightningBracketSeries", function () {
  it("Should create a series", async function () {
    const [owner] = await ethers.getSigners();
    const Contract = await ethers.getContractFactory("LightningBracketSeries");
    const contract = await Contract.deploy();

    await contract.createReplicaSeries(
      "test-series",
      "Test Tournament",
      ethers.utils.parseEther("0.001"),
      3600  // 1 hour
    );

    const series = await contract.getReplicaSeries("test-series");
    expect(series.headline).to.equal("Test Tournament");
  });
});
```

### API Reference

**Contract Address (Sepolia):**
```
0x... (deployed address)
```

**ABI Snippet:**
```json
[
  "function createReplicaSeries(string,string,uint256,uint256) external",
  "function enterReplicaSeries(string,uint8,bytes,bytes) external payable",
  "function getReplicaSeries(string) external view returns (tuple)",
  "event SeriesCreated(string indexed,string,uint256,uint256)"
]
```

---

## 🔒 Security Considerations

### Audited Components
- ✅ FHE operations via Zama's audited `@fhevm/solidity` library
- ✅ Standard Solidity patterns (checks-effects-interactions)
- ✅ ReentrancyGuard on fund transfers

### Known Limitations
- ⚠️ Blockhash randomness is not 100% secure (future: VRF integration)
- ⚠️ Gas costs for FHE operations are higher than standard EVM
- ⚠️ Requires Zama gateway availability for decryption

### Best Practices
- Never share your private key
- Verify contract address before transactions
- Test on Sepolia before mainnet
- Monitor gas prices during high network congestion

---

## 🗺️ Roadmap

### Phase 1: Core Functionality ✅
- [x] Three-tier bracket system
- [x] FHE weight encryption
- [x] Player-initiated reveal process
- [x] Automated settlement
- [x] Prize/refund claims
- [x] Frontend with auto-reveal

### Phase 2: Enhanced Features 🚧
- [ ] Multi-series participation (single user in multiple series)
- [ ] Leaderboard system (global rankings)
- [ ] NFT badges for winners
- [ ] Custom prize splits (Apex:50%, Surge:30%, Drift:20%)
- [ ] Creator boosts (additional prize pool injection)

### Phase 3: Advanced Gameplay 🔮
- [ ] Cross-series linkage (team tournaments)
- [ ] Commit-reveal personal proofs (strategy verification)
- [ ] Slashing mechanism (prevent malicious behavior)
- [ ] VRF-based randomness (replace blockhash)
- [ ] Layer 2 deployment (lower gas costs)

### Phase 4: Ecosystem Growth 🌍
- [ ] Multi-chain support (Polygon, Arbitrum, etc.)
- [ ] DAO governance (community-driven parameters)
- [ ] Sponsored series (brand partnerships)
- [ ] Mobile app (React Native)
- [ ] Analytics dashboard (historical data)

---

## 📄 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2025 Lightning Bracket Series

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📞 Support

- **Documentation**: [Learn Page](https://lightning-bracket-series-9ey1wtbvx-songsus-projects.vercel.app/learn)
- **Demo Video**: Available on Learn page
- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Discord**: [Join Community](#)
- **Twitter**: [@LightningBracket](#)

---

<div align="center">

**Built with ⚡ by the Lightning Bracket Series Team**

Powered by [Zama fhEVM](https://www.zama.ai/) | [Ethereum](https://ethereum.org/) | [React](https://react.dev/)

</div>
