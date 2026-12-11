// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract EnergyData {
    struct Record {
        string deviceId;
        string dataHash;
        uint256 timestamp;
    }

    Record[] private records;

    event DataStored(string deviceId, string dataHash, uint256 timestamp);

    function storeData(string memory _deviceId, string memory _dataHash) public {
        records.push(Record(_deviceId, _dataHash, block.timestamp));
        emit DataStored(_deviceId, _dataHash, block.timestamp);
    }

    function getCount() public view returns (uint256) {
        return records.length;
    }

    function getRecord(uint256 _index) public view returns (string memory, string memory, uint256) {
        require(_index < records.length, "Index out of bounds");
        Record memory rec = records[_index];
        return (rec.deviceId, rec.dataHash, rec.timestamp);
    }
}
