// SPDX-License-Identifier: MIT

pragma solidity ^0.8.20;

contract BlockFab {

    struct ManufacturingRecord {
        string waferId;
        string eventType;
        string dataHash;
        uint256 timestamp;
        address recordedBy;
    }

    uint256 public recordCount;

    mapping(uint256 => ManufacturingRecord)
        public records;

    event RecordAdded(
        uint256 indexed recordId,
        string waferId,
        string eventType,
        string dataHash,
        uint256 timestamp,
        address recordedBy
    );

    function addRecord(
        string memory waferId,
        string memory eventType,
        string memory dataHash
    ) public {

        recordCount++;

        records[recordCount] =
            ManufacturingRecord({
                waferId: waferId,
                eventType: eventType,
                dataHash: dataHash,
                timestamp: block.timestamp,
                recordedBy: msg.sender
            });

        emit RecordAdded(
            recordCount,
            waferId,
            eventType,
            dataHash,
            block.timestamp,
            msg.sender
        );
    }

    function getRecord(
        uint256 recordId
    )
        public
        view
        returns (
            string memory,
            string memory,
            string memory,
            uint256,
            address
        )
    {
        ManufacturingRecord memory record =
            records[recordId];

        return (
            record.waferId,
            record.eventType,
            record.dataHash,
            record.timestamp,
            record.recordedBy
        );
    }
}