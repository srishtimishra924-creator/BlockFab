// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract BlockFabLedger {

    struct Batch {
        string waferId;
        string product;
        string technology;
        string customer;
        uint256 createdAt;
        bool exists;
    }

    struct ManufacturingEvent {
        string batchId;
        string eventType;
        string description;
        uint256 timestamp;
        bytes32 previousHash;
        bytes32 eventHash;
        address recordedBy;
    }

    mapping(string => Batch) private batches;

    mapping(string => ManufacturingEvent[]) private batchEvents;

    string[] private batchIds;

    event BatchRegistered(
        string indexed batchId,
        string waferId,
        string product,
        uint256 timestamp,
        address recordedBy
    );

    event ManufacturingEventRecorded(
        string indexed batchId,
        string eventType,
        bytes32 eventHash,
        bytes32 previousHash,
        uint256 timestamp,
        address recordedBy
    );


    function registerBatch(
        string calldata batchId,
        string calldata waferId,
        string calldata product,
        string calldata technology,
        string calldata customer
    ) external {

        require(
            !batches[batchId].exists,
            "Batch already exists"
        );

        batches[batchId] = Batch({
            waferId: waferId,
            product: product,
            technology: technology,
            customer: customer,
            createdAt: block.timestamp,
            exists: true
        });

        batchIds.push(batchId);

        emit BatchRegistered(
            batchId,
            waferId,
            product,
            block.timestamp,
            msg.sender
        );
    }


    function recordEvent(
        string calldata batchId,
        string calldata eventType,
        string calldata description
    ) external returns (bytes32) {

        require(
            batches[batchId].exists,
            "Batch does not exist"
        );

        bytes32 previousHash = bytes32(0);

        uint256 eventNumber =
            batchEvents[batchId].length;

        if (eventNumber > 0) {
            previousHash =
                batchEvents[batchId][eventNumber - 1]
                .eventHash;
        }

        bytes32 eventHash = keccak256(
            abi.encodePacked(
                batchId,
                eventType,
                description,
                block.timestamp,
                previousHash,
                msg.sender
            )
        );

        batchEvents[batchId].push(
            ManufacturingEvent({
                batchId: batchId,
                eventType: eventType,
                description: description,
                timestamp: block.timestamp,
                previousHash: previousHash,
                eventHash: eventHash,
                recordedBy: msg.sender
            })
        );

        emit ManufacturingEventRecorded(
            batchId,
            eventType,
            eventHash,
            previousHash,
            block.timestamp,
            msg.sender
        );

        return eventHash;
    }


    function verifyEvent(
        string calldata batchId,
        bytes32 eventHash
    ) external view returns (bool) {

        ManufacturingEvent[] memory events =
            batchEvents[batchId];

        for (
            uint256 i = 0;
            i < events.length;
            i++
        ) {

            if (
                events[i].eventHash ==
                eventHash
            ) {
                return true;
            }
        }

        return false;
    }


    function getBatch(
        string calldata batchId
    )
        external
        view
        returns (
            string memory,
            string memory,
            string memory,
            string memory,
            uint256,
            bool
        )
    {

        Batch memory batch =
            batches[batchId];

        return (
            batch.waferId,
            batch.product,
            batch.technology,
            batch.customer,
            batch.createdAt,
            batch.exists
        );
    }


    function getEventCount(
        string calldata batchId
    )
        external
        view
        returns (uint256)
    {
        return batchEvents[batchId].length;
    }


    function getEvent(
        string calldata batchId,
        uint256 index
    )
        external
        view
        returns (
            string memory,
            string memory,
            string memory,
            uint256,
            bytes32,
            bytes32,
            address
        )
    {

        ManufacturingEvent memory eventData =
            batchEvents[batchId][index];

        return (
            eventData.batchId,
            eventData.eventType,
            eventData.description,
            eventData.timestamp,
            eventData.previousHash,
            eventData.eventHash,
            eventData.recordedBy
        );
    }


    function getBatchCount()
        external
        view
        returns (uint256)
    {
        return batchIds.length;
    }
}