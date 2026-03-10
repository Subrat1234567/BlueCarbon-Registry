// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract CarbonCreditNFT is ERC721URIStorage, AccessControl, Pausable {
    using Counters for Counters.Counter;

    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    Counters.Counter private _tokenIdCounter;

    struct CarbonCreditCertificate {
        uint256 tokenId;
        uint256 projectId;
        uint256 carbonAmount; // tCO2e
        uint256 vintageYear;
        string methodology;
        string verificationStandard;
        address originalOwner;
        uint256 issuedAt;
        bool retired;
        uint256 retiredAt;
        string retirementReason;
        string metadataURI;
    }

    mapping(uint256 => CarbonCreditCertificate) public certificates;
    mapping(uint256 => uint256[]) public projectCertificates; // projectId => tokenIds
    mapping(address => uint256[]) public ownerCertificates; // owner => tokenIds

    event CarbonCreditMinted(
        uint256 indexed tokenId,
        uint256 indexed projectId,
        address indexed owner,
        uint256 carbonAmount,
        uint256 vintageYear
    );

    event CarbonCreditRetired(
        uint256 indexed tokenId,
        address indexed owner,
        string reason,
        uint256 retiredAt
    );

    event CarbonCreditTransferred(
        uint256 indexed tokenId,
        address indexed from,
        address indexed to,
        uint256 carbonAmount
    );

    constructor(
        string memory name,
        string memory symbol,
        address admin
    ) ERC721(name, symbol) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(MINTER_ROLE, admin);
        _grantRole(PAUSER_ROLE, admin);
    }

    /**
     * @dev Mint a new carbon credit certificate
     */
    function mintCarbonCredit(
        address to,
        uint256 projectId,
        uint256 carbonAmount,
        uint256 vintageYear,
        string memory methodology,
        string memory verificationStandard,
        string memory metadataURI
    ) external onlyRole(MINTER_ROLE) whenNotPaused returns (uint256) {
        require(to != address(0), "Cannot mint to zero address");
        require(carbonAmount > 0, "Carbon amount must be positive");
        require(vintageYear > 0, "Vintage year must be positive");
        require(bytes(methodology).length > 0, "Methodology required");
        require(bytes(verificationStandard).length > 0, "Verification standard required");

        _tokenIdCounter.increment();
        uint256 tokenId = _tokenIdCounter.current();

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, metadataURI);

        certificates[tokenId] = CarbonCreditCertificate({
            tokenId: tokenId,
            projectId: projectId,
            carbonAmount: carbonAmount,
            vintageYear: vintageYear,
            methodology: methodology,
            verificationStandard: verificationStandard,
            originalOwner: to,
            issuedAt: block.timestamp,
            retired: false,
            retiredAt: 0,
            retirementReason: "",
            metadataURI: metadataURI
        });

        projectCertificates[projectId].push(tokenId);
        ownerCertificates[to].push(tokenId);

        emit CarbonCreditMinted(tokenId, projectId, to, carbonAmount, vintageYear);

        return tokenId;
    }

    /**
     * @dev Retire a carbon credit certificate
     */
    function retireCarbonCredit(
        uint256 tokenId,
        string memory reason
    ) external whenNotPaused {
        require(_exists(tokenId), "Token does not exist");
        require(ownerOf(tokenId) == msg.sender, "Not the owner");
        require(!certificates[tokenId].retired, "Credit already retired");
        require(bytes(reason).length > 0, "Retirement reason required");

        certificates[tokenId].retired = true;
        certificates[tokenId].retiredAt = block.timestamp;
        certificates[tokenId].retirementReason = reason;

        emit CarbonCreditRetired(tokenId, msg.sender, reason, block.timestamp);
    }

    /**
     * @dev Get certificate details
     */
    function getCertificate(uint256 tokenId) external view returns (CarbonCreditCertificate memory) {
        require(_exists(tokenId), "Token does not exist");
        return certificates[tokenId];
    }

    /**
     * @dev Get certificates for a project
     */
    function getProjectCertificates(uint256 projectId) external view returns (uint256[] memory) {
        return projectCertificates[projectId];
    }

    /**
     * @dev Get certificates owned by an address
     */
    function getOwnerCertificates(address owner) external view returns (uint256[] memory) {
        return ownerCertificates[owner];
    }

    /**
     * @dev Get total carbon credits for a project
     */
    function getProjectTotalCarbon(uint256 projectId) external view returns (uint256) {
        uint256 total = 0;
        for (uint256 i = 0; i < projectCertificates[projectId].length; i++) {
            uint256 tokenId = projectCertificates[projectId][i];
            if (!certificates[tokenId].retired) {
                total += certificates[tokenId].carbonAmount;
            }
        }
        return total;
    }

    /**
     * @dev Get total carbon credits owned by an address
     */
    function getOwnerTotalCarbon(address owner) external view returns (uint256) {
        uint256 total = 0;
        for (uint256 i = 0; i < ownerCertificates[owner].length; i++) {
            uint256 tokenId = ownerCertificates[owner][i];
            if (!certificates[tokenId].retired) {
                total += certificates[tokenId].carbonAmount;
            }
        }
        return total;
    }

    /**
     * @dev Override transfer to update owner certificates
     */
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId,
        uint256 batchSize
    ) internal override {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);

        // Remove from old owner's certificates
        if (from != address(0)) {
            uint256[] storage fromCertificates = ownerCertificates[from];
            for (uint256 i = 0; i < fromCertificates.length; i++) {
                if (fromCertificates[i] == tokenId) {
                    fromCertificates[i] = fromCertificates[fromCertificates.length - 1];
                    fromCertificates.pop();
                    break;
                }
            }
        }

        // Add to new owner's certificates
        if (to != address(0)) {
            ownerCertificates[to].push(tokenId);
        }

        // Emit transfer event with carbon amount
        if (from != address(0) && to != address(0)) {
            emit CarbonCreditTransferred(
                tokenId,
                from,
                to,
                certificates[tokenId].carbonAmount
            );
        }
    }

    /**
     * @dev Pause contract (only pauser)
     */
    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    /**
     * @dev Unpause contract (only pauser)
     */
    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    /**
     * @dev Get total supply
     */
    function totalSupply() external view returns (uint256) {
        return _tokenIdCounter.current();
    }

    /**
     * @dev Check if token exists
     */
    function exists(uint256 tokenId) external view returns (bool) {
        return _exists(tokenId);
    }

    /**
     * @dev Supports interface
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721URIStorage, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}