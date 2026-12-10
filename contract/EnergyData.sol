
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract EnergyData {

    // Structure to store energy data records
    struct Record {
        string deviceId;
        string dataHash;
        uint256 timestamp;
    }

    // Array to store all records
    Record[] public records;

    // Event emitted when new data is stored
    event DataStored(
        string deviceId,
        string dataHash,
        uint256 timestamp
    );

    // Function to store new energy data
    function storeData(
        string memory _deviceId,
        string memory _dataHash
    ) public {
        Record memory newRecord = Record({
            deviceId: _deviceId,
            dataHash: _dataHash,
            timestamp: block.timestamp
        });

        records.push(newRecord);

        emit DataStored(
            _deviceId,
            _dataHash,
            block.timestamp
        );
    }

    // Function to retrieve a record by index
    function getRecord(uint256 index)
        public
        view
        returns (
            string memory,
            string memory,
            uint256
        )
    {
        Record memory r = records[index];

        return (
            r.deviceId,
            r.dataHash,
            r.timestamp
        );
    }

    // Function to get the total number of records
    function getCount()
        public
        view
        returns (uint256)
    {
        return records.length;
    }
}
