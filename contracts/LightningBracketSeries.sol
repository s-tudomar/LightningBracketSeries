// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, euint64, externalEuint64 } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title LightningBracketSeries v0.9.1
 * @notice Three-tier decentralized rapid tournament. All weighted exposures accumulate in ciphertext, achieving fair settlement through self-service public decryption and proofs.
 */
contract LightningBracketSeries is ZamaEthereumConfig {
    enum BracketTier {
        Apex,
        Surge,
        Drift
    }

    struct TierStat {
        euint64 exposureCipher; // Encrypted exposure
        uint64 revealedExposure; // Latest revealed exposure
        uint256 entrants;
    }

    struct Series {
        bool exists;
        string headline;
        uint256 entryFee;
        uint256 lockTime;
        uint256 prizePool;
        bool cancelled;
        bool exposuresReady;
        bool settled;
        bool pushAll;
        uint8 winningTier;
        uint256 winnerCount;
        TierStat[3] tiers;
        address[] players;
    }

    struct Entry {
        bool exists;
        bool claimed;
        uint8 tier;
        euint64 weightCipher;
    }

    struct RevealRequest {
        bytes32[3] handles;
        bool pending;
    }

    mapping(string => Series) private seriesById;
    mapping(string => mapping(address => Entry)) private entries;
    mapping(string => RevealRequest) private revealBySeries;
    string[] private catalog;

    uint256 public constant MIN_ENTRY_FEE = 0.00035 ether;
    uint256 public constant MIN_DURATION = 10 minutes;
    uint256 public constant MAX_DURATION = 72 hours;

    event SeriesCreated(string indexed seriesId, string headline, uint256 entryFee, uint256 lockTime);
    event EntryPlaced(string indexed seriesId, address indexed player, uint8 tier);
    event EntryAdjusted(string indexed seriesId, address indexed player, uint8 tier);
    event ExposureRevealRequested(string indexed seriesId, bytes32 apexHandle, bytes32 surgeHandle, bytes32 driftHandle);
    event ExposureRevealSubmitted(string indexed seriesId, uint64 apex, uint64 surge, uint64 drift);
    event SeriesSettled(string indexed seriesId, uint8 winningTier, bool pushAll, uint256 winnerCount);
    event PrizeClaimed(string indexed seriesId, address indexed player, uint256 amount);
    event RefundClaimed(string indexed seriesId, address indexed player, uint256 amount);

    error SeriesExists();
    error SeriesMissing();
    error InvalidFee();
    error InvalidDuration();
    error InvalidTier();
    error Locked();
    error AlreadyEntered();
    error EntryMissing();
    error RevealPending();
    error RevealMissing();
    error NotSettled();
    error NotWinner();
    error AlreadyClaimed();
    error NotRefundable();

    /** ----------------------- Series Creation ----------------------- */

    function createReplicaSeries(
        string calldata seriesId,
        string calldata headline,
        uint256 entryFee,
        uint256 duration
    ) external {
        if (seriesById[seriesId].exists) revert SeriesExists();
        if (entryFee < MIN_ENTRY_FEE) revert InvalidFee();
        if (duration < MIN_DURATION || duration > MAX_DURATION) revert InvalidDuration();

        Series storage series = seriesById[seriesId];
        series.exists = true;
        series.headline = headline;
        series.entryFee = entryFee;
        series.lockTime = block.timestamp + duration;
        series.winningTier = type(uint8).max;

        for (uint8 i = 0; i < 3; i++) {
            series.tiers[i].exposureCipher = FHE.asEuint64(0);
            FHE.allowThis(series.tiers[i].exposureCipher);
        }

        catalog.push(seriesId);
        emit SeriesCreated(seriesId, headline, entryFee, series.lockTime);
    }

    /** ----------------------- Participation ----------------------- */

    function enterReplicaSeries(
        string calldata seriesId,
        uint8 tier,
        externalEuint64 encryptedWeight,
        bytes calldata proof
    ) external payable {
        Series storage series = seriesById[seriesId];
        if (!series.exists) revert SeriesMissing();
        if (series.cancelled) revert Locked();
        if (block.timestamp >= series.lockTime) revert Locked();
        if (tier > uint8(BracketTier.Drift)) revert InvalidTier();
        if (msg.value != series.entryFee) revert InvalidFee();

        Entry storage entry = entries[seriesId][msg.sender];
        if (entry.exists && !entry.claimed) revert AlreadyEntered();

        euint64 weight = FHE.fromExternal(encryptedWeight, proof);
        _updateExposure(series, tier, weight, true);

        entry.exists = true;
        entry.claimed = false;
        entry.tier = tier;
        entry.weightCipher = weight;
        FHE.allow(weight, msg.sender);

        series.tiers[tier].entrants += 1;
        series.players.push(msg.sender);
        series.prizePool += msg.value;

        emit EntryPlaced(seriesId, msg.sender, tier);
    }

    function adjustReplicaEntry(
        string calldata seriesId,
        uint8 newTier,
        externalEuint64 newEncryptedWeight,
        bytes calldata proof
    ) external {
        Series storage series = seriesById[seriesId];
        if (!series.exists) revert SeriesMissing();
        if (series.cancelled) revert Locked();
        if (block.timestamp >= series.lockTime) revert Locked();
        if (newTier > uint8(BracketTier.Drift)) revert InvalidTier();

        Entry storage entry = entries[seriesId][msg.sender];
        if (!entry.exists) revert EntryMissing();

        _updateExposure(series, entry.tier, entry.weightCipher, false);
        series.tiers[entry.tier].entrants -= 1;

        euint64 newWeight = FHE.fromExternal(newEncryptedWeight, proof);
        _updateExposure(series, newTier, newWeight, true);

        entry.tier = newTier;
        entry.weightCipher = newWeight;
        entry.claimed = false;
        FHE.allow(newWeight, msg.sender);

        series.tiers[newTier].entrants += 1;
        emit EntryAdjusted(seriesId, msg.sender, newTier);
    }

    /** ----------------------- Exposure Reveal ----------------------- */

    function requestReplicaExposureReveal(string calldata seriesId) external {
        Series storage series = seriesById[seriesId];
        if (!series.exists) revert SeriesMissing();
        if (series.cancelled) revert Locked();
        if (block.timestamp < series.lockTime) revert Locked();
        if (series.exposuresReady) revert Locked();

        RevealRequest storage request = revealBySeries[seriesId];
        if (request.pending) revert RevealPending();

        bytes32[3] memory handles;
        for (uint8 i = 0; i < 3; i++) {
            FHE.makePubliclyDecryptable(series.tiers[i].exposureCipher);
            handles[i] = FHE.toBytes32(series.tiers[i].exposureCipher);
        }

        request.handles = handles;
        request.pending = true;

        emit ExposureRevealRequested(seriesId, handles[0], handles[1], handles[2]);
    }

    function submitReplicaExposureReveal(
        string calldata seriesId,
        bytes calldata abiEncodedClearExposures,
        bytes calldata decryptionProof
    ) external {
        Series storage series = seriesById[seriesId];
        if (!series.exists) revert SeriesMissing();
        if (series.exposuresReady) revert Locked();

        RevealRequest storage request = revealBySeries[seriesId];
        if (!request.pending) revert RevealMissing();

        bytes32[] memory handles = new bytes32[](3);
        handles[0] = request.handles[0];
        handles[1] = request.handles[1];
        handles[2] = request.handles[2];

        FHE.checkSignatures(handles, abiEncodedClearExposures, decryptionProof);

        (uint64 apex, uint64 surge, uint64 drift) = abi.decode(abiEncodedClearExposures, (uint64, uint64, uint64));

        series.tiers[uint8(BracketTier.Apex)].revealedExposure = apex;
        series.tiers[uint8(BracketTier.Surge)].revealedExposure = surge;
        series.tiers[uint8(BracketTier.Drift)].revealedExposure = drift;
        series.exposuresReady = true;

        request.pending = false;
        emit ExposureRevealSubmitted(seriesId, apex, surge, drift);
    }

    /** ----------------------- Settlement ----------------------- */

    function settleReplicaSeries(string calldata seriesId) external {
        Series storage series = seriesById[seriesId];
        if (!series.exists) revert SeriesMissing();
        if (series.cancelled) revert Locked();
        if (block.timestamp < series.lockTime) revert Locked();
        if (!series.exposuresReady) revert Locked();
        if (series.settled) revert Locked();

        uint64 maxExposure = 0;
        uint8[] memory candidates = new uint8[](3);
        uint8 candidateCount = 0;

        for (uint8 i = 0; i < 3; i++) {
            uint64 exposure = series.tiers[i].revealedExposure;
            if (exposure > maxExposure) {
                maxExposure = exposure;
                candidateCount = 0;
                candidates[candidateCount++] = i;
            } else if (exposure == maxExposure) {
                candidates[candidateCount++] = i;
            }
        }

        if (maxExposure == 0) {
            series.pushAll = true;
            series.winningTier = type(uint8).max;
            series.winnerCount = 0;
        } else if (candidateCount == 1) {
            uint8 winnerTier = candidates[0];
            series.winningTier = winnerTier;
            series.winnerCount = series.tiers[winnerTier].entrants;
            series.pushAll = (series.winnerCount == 0);
        } else {
            bytes32 entropy = keccak256(abi.encodePacked(blockhash(block.number - 1), seriesId));
            uint8 idx = uint8(uint256(entropy) % candidateCount);
            uint8 winner = candidates[idx];
            series.winningTier = winner;
            series.winnerCount = series.tiers[winner].entrants;
            series.pushAll = (series.winnerCount == 0);
        }

        series.settled = true;
        emit SeriesSettled(seriesId, series.winningTier, series.pushAll, series.winnerCount);
    }

    /** ----------------------- Claims ----------------------- */

    function claimReplicaPrize(string calldata seriesId) external {
        Series storage series = seriesById[seriesId];
        if (!series.exists) revert SeriesMissing();
        if (!series.settled || series.cancelled || series.pushAll) revert NotSettled();

        Entry storage entry = entries[seriesId][msg.sender];
        if (!entry.exists) revert NotWinner();
        if (entry.claimed) revert AlreadyClaimed();
        if (entry.tier != series.winningTier) revert NotWinner();

        uint256 winners = series.winnerCount;
        require(winners > 0, "No winners");

        uint256 payout = series.prizePool / winners;
        entry.claimed = true;

        (bool success, ) = payable(msg.sender).call{ value: payout }("");
        require(success, "Transfer failed");

        emit PrizeClaimed(seriesId, msg.sender, payout);
    }

    function claimReplicaRefund(string calldata seriesId) external {
        Series storage series = seriesById[seriesId];
        if (!series.exists) revert SeriesMissing();
        if (!(series.cancelled || (series.settled && series.pushAll))) revert NotRefundable();

        Entry storage entry = entries[seriesId][msg.sender];
        if (!entry.exists) revert EntryMissing();
        if (entry.claimed) revert AlreadyClaimed();

        entry.claimed = true;
        (bool success, ) = payable(msg.sender).call{ value: series.entryFee }("");
        require(success, "Refund failed");

        emit RefundClaimed(seriesId, msg.sender, series.entryFee);
    }

    /** ----------------------- Views ----------------------- */

    function listReplicaSeriesIds() external view returns (string[] memory) {
        return catalog;
    }

    function getReplicaSeries(string calldata seriesId)
        external
        view
        returns (
            string memory headline,
            uint256 entryFee,
            uint256 lockTime,
            uint256 prizePool,
            bool cancelled,
            bool exposuresReady,
            bool settled,
            bool pushAll,
            uint8 winningTier,
            uint256 winnerCount
        )
    {
        Series storage series = seriesById[seriesId];
        if (!series.exists) revert SeriesMissing();
        return (
            series.headline,
            series.entryFee,
            series.lockTime,
            series.prizePool,
            series.cancelled,
            series.exposuresReady,
            series.settled,
            series.pushAll,
            series.winningTier,
            series.winnerCount
        );
    }

    function getReplicaTierStats(string calldata seriesId) external view returns (TierStat[3] memory stats) {
        Series storage series = seriesById[seriesId];
        if (!series.exists) revert SeriesMissing();
        stats = series.tiers;
    }

    function getReplicaPlayers(string calldata seriesId) external view returns (address[] memory) {
        Series storage series = seriesById[seriesId];
        if (!series.exists) revert SeriesMissing();
        return series.players;
    }

    /** ----------------------- Internal Helpers ----------------------- */

    function _updateExposure(
        Series storage series,
        uint8 tier,
        euint64 weight,
        bool add
    ) internal {
        if (add) {
            series.tiers[tier].exposureCipher = FHE.add(series.tiers[tier].exposureCipher, weight);
        } else {
            series.tiers[tier].exposureCipher = FHE.sub(series.tiers[tier].exposureCipher, weight);
        }
        FHE.allowThis(series.tiers[tier].exposureCipher);
    }
}
