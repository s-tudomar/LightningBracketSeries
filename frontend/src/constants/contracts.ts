const envAddress = import.meta.env.VITE_LIGHTNING_BRACKET_SERIES_ADDRESS?.trim();
if (!envAddress || !/^0x[a-fA-F0-9]{40}$/.test(envAddress)) {
  throw new Error("VITE_LIGHTNING_BRACKET_SERIES_ADDRESS is not set or has invalid format");
}

export const LIGHTNING_BRACKET_SERIES_ADDRESS = envAddress as `0x${string}`;

export const LIGHTNING_BRACKET_SERIES_ABI = [
  {
    type: "function",
    name: "createReplicaSeries",
    stateMutability: "nonpayable",
    inputs: [
      { name: "seriesId", type: "string" },
      { name: "headline", type: "string" },
      { name: "entryFee", type: "uint256" },
      { name: "duration", type: "uint256" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "enterReplicaSeries",
    stateMutability: "payable",
    inputs: [
      { name: "seriesId", type: "string" },
      { name: "tier", type: "uint8" },
      { name: "encryptedWeight", type: "bytes32" },
      { name: "proof", type: "bytes" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "adjustReplicaEntry",
    stateMutability: "nonpayable",
    inputs: [
      { name: "seriesId", type: "string" },
      { name: "newTier", type: "uint8" },
      { name: "newEncryptedWeight", type: "bytes32" },
      { name: "proof", type: "bytes" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "requestReplicaExposureReveal",
    stateMutability: "nonpayable",
    inputs: [{ name: "seriesId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "submitReplicaExposureReveal",
    stateMutability: "nonpayable",
    inputs: [
      { name: "seriesId", type: "string" },
      { name: "abiEncodedClearExposures", type: "bytes" },
      { name: "decryptionProof", type: "bytes" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "settleReplicaSeries",
    stateMutability: "nonpayable",
    inputs: [{ name: "seriesId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "claimReplicaPrize",
    stateMutability: "nonpayable",
    inputs: [{ name: "seriesId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "claimReplicaRefund",
    stateMutability: "nonpayable",
    inputs: [{ name: "seriesId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "listReplicaSeriesIds",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string[]" }]
  },
  {
    type: "function",
    name: "getReplicaSeries",
    stateMutability: "view",
    inputs: [{ name: "seriesId", type: "string" }],
    outputs: [
      { name: "headline", type: "string" },
      { name: "entryFee", type: "uint256" },
      { name: "lockTime", type: "uint256" },
      { name: "prizePool", type: "uint256" },
      { name: "cancelled", type: "bool" },
      { name: "exposuresReady", type: "bool" },
      { name: "settled", type: "bool" },
      { name: "pushAll", type: "bool" },
      { name: "winningTier", type: "uint8" },
      { name: "winnerCount", type: "uint256" }
    ]
  },
  {
    type: "function",
    name: "getReplicaTierStats",
    stateMutability: "view",
    inputs: [{ name: "seriesId", type: "string" }],
    outputs: [
      {
        name: "stats",
        type: "tuple[3]",
        components: [
          { name: "exposureCipher", type: "bytes32" },
          { name: "revealedExposure", type: "uint64" },
          { name: "entrants", type: "uint256" }
        ]
      }
    ]
  },
  {
    type: "function",
    name: "getReplicaPlayers",
    stateMutability: "view",
    inputs: [{ name: "seriesId", type: "string" }],
    outputs: [{ name: "", type: "address[]" }]
  },
  {
    type: "event",
    name: "SeriesCreated",
    inputs: [
      { name: "seriesId", type: "string", indexed: true },
      { name: "headline", type: "string", indexed: false },
      { name: "entryFee", type: "uint256", indexed: false },
      { name: "lockTime", type: "uint256", indexed: false }
    ]
  },
  {
    type: "event",
    name: "EntryPlaced",
    inputs: [
      { name: "seriesId", type: "string", indexed: true },
      { name: "player", type: "address", indexed: true },
      { name: "tier", type: "uint8", indexed: false }
    ]
  },
  {
    type: "event",
    name: "EntryAdjusted",
    inputs: [
      { name: "seriesId", type: "string", indexed: true },
      { name: "player", type: "address", indexed: true },
      { name: "newTier", type: "uint8", indexed: false }
    ]
  },
  {
    type: "event",
    name: "ExposureRevealRequested",
    inputs: [
      { name: "seriesId", type: "string", indexed: true },
      { name: "apexHandle", type: "bytes32", indexed: false },
      { name: "surgeHandle", type: "bytes32", indexed: false },
      { name: "driftHandle", type: "bytes32", indexed: false }
    ]
  },
  {
    type: "event",
    name: "ExposureRevealSubmitted",
    inputs: [
      { name: "seriesId", type: "string", indexed: true },
      { name: "apex", type: "uint64", indexed: false },
      { name: "surge", type: "uint64", indexed: false },
      { name: "drift", type: "uint64", indexed: false }
    ]
  },
  {
    type: "event",
    name: "SeriesSettled",
    inputs: [
      { name: "seriesId", type: "string", indexed: true },
      { name: "winningTier", type: "uint8", indexed: false },
      { name: "pushAll", type: "bool", indexed: false },
      { name: "winnerCount", type: "uint256", indexed: false }
    ]
  },
  {
    type: "event",
    name: "PrizeClaimed",
    inputs: [
      { name: "seriesId", type: "string", indexed: true },
      { name: "player", type: "address", indexed: true },
      { name: "payout", type: "uint256", indexed: false }
    ]
  },
  {
    type: "event",
    name: "RefundClaimed",
    inputs: [
      { name: "seriesId", type: "string", indexed: true },
      { name: "player", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false }
    ]
  },
  {
    type: "error",
    name: "SeriesExists"
  },
  {
    type: "error",
    name: "SeriesMissing"
  },
  {
    type: "error",
    name: "InvalidFee"
  },
  {
    type: "error",
    name: "InvalidDuration"
  },
  {
    type: "error",
    name: "InvalidTier"
  },
  {
    type: "error",
    name: "Locked"
  },
  {
    type: "error",
    name: "AlreadyEntered"
  },
  {
    type: "error",
    name: "EntryMissing"
  },
  {
    type: "error",
    name: "RevealPending"
  },
  {
    type: "error",
    name: "RevealMissing"
  },
  {
    type: "error",
    name: "NotSettled"
  },
  {
    type: "error",
    name: "NotWinner"
  },
  {
    type: "error",
    name: "AlreadyClaimed"
  },
  {
    type: "error",
    name: "NotRefundable"
  }
] as const;

