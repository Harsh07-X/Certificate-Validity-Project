// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract CertificateStore {
    address public owner;

    struct Certificate {
        string studentName;
        uint256 issueDate;
        bool isValid;
    }

    // Mapping from a unique hash (SHA-256) of the certificate details to the Certificate struct
    mapping(bytes32 => Certificate) public certificates;

    event CertificateIssued(bytes32 indexed certHash, string studentName, uint256 issueDate);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only the issuer can perform this action");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    // Issue a certificate by storing its details against its hash
    function issueCertificate(bytes32 _certHash, string memory _studentName, uint256 _issueDate) public onlyOwner {
        require(!certificates[_certHash].isValid, "Certificate already exists");

        certificates[_certHash] = Certificate({
            studentName: _studentName,
            issueDate: _issueDate,
            isValid: true
        });

        emit CertificateIssued(_certHash, _studentName, _issueDate);
    }

    // Verify a certificate using its hash
    function verifyCertificate(bytes32 _certHash) public view returns (bool, string memory, uint256) {
        Certificate memory cert = certificates[_certHash];
        return (cert.isValid, cert.studentName, cert.issueDate);
    }
}
