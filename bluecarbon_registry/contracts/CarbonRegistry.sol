// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "./CarbonCredit.sol";

contract CarbonRegistry is AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");
    bytes32 public constant PROJECT_MANAGER_ROLE = keccak256("PROJECT_MANAGER_ROLE");

    struct Project {
        uint256 id;
        string name;
        string description;
        string location;
        string ecosystemType;
        string projectType;
        uint256 expectedSequestration; // tCO2e/year
        uint256 actualSequestration; // tCO2e/year
        address owner;
        ProjectStatus status;
        uint256 createdAt;
        uint256 verifiedAt;
        string verificationNotes;
        string ipfsHash; // For storing project documents
    }

    enum ProjectStatus {
        Draft,
        Submitted,
        UnderReview,
        Approved,
        Rejected,
        Suspended
    }

    struct Verification {
        uint256 projectId;
        address verifier;
        bool approved;
        string notes;
        uint256 timestamp;
        uint256 carbonCreditsIssued;
    }

    // State variables
    CarbonCredit public carbonCreditToken;
    uint256 public projectCounter;
    uint256 public verificationCounter;

    // Mappings
    mapping(uint256 => Project) public projects;
    mapping(uint256 => Verification) public verifications;
    mapping(address => uint256[]) public userProjects;
    mapping(string => bool) public usedIpfsHashes;

    // Events
    event ProjectRegistered(
        uint256 indexed projectId,
        address indexed owner,
        string name,
        string ecosystemType
    );

    event ProjectUpdated(
        uint256 indexed projectId,
        address indexed owner,
        ProjectStatus status
    );

    event ProjectVerified(
        uint256 indexed projectId,
        address indexed verifier,
        bool approved,
        uint256 carbonCreditsIssued
    );

    event CarbonCreditsMinted(
        uint256 indexed projectId,
        address indexed recipient,
        uint256 amount
    );

    event ProjectSuspended(
        uint256 indexed projectId,
        address indexed admin,
        string reason
    );

    // Modifiers
    modifier onlyProjectOwner(uint256 _projectId) {
        require(projects[_projectId].owner == msg.sender, "Not project owner");
        _;
    }

    modifier projectExists(uint256 _projectId) {
        require(_projectId > 0 && _projectId <= projectCounter, "Project does not exist");
        _;
    }

    modifier validProjectStatus(ProjectStatus _status) {
        require(uint256(_status) <= 5, "Invalid project status");
        _;
    }

    constructor(address _carbonCreditToken, address _admin) {
        carbonCreditToken = CarbonCredit(_carbonCreditToken);
        
        _grantRole(DEFAULT_ADMIN_ROLE, _admin);
        _grantRole(VERIFIER_ROLE, _admin);
        _grantRole(PROJECT_MANAGER_ROLE, _admin);
    }

    /**
     * @dev Register a new blue carbon project
     */
    function registerProject(
        string memory _name,
        string memory _description,
        string memory _location,
        string memory _ecosystemType,
        string memory _projectType,
        uint256 _expectedSequestration,
        string memory _ipfsHash
    ) external whenNotPaused nonReentrant returns (uint256) {
        require(bytes(_name).length > 0, "Project name required");
        require(bytes(_description).length > 0, "Project description required");
        require(_expectedSequestration > 0, "Expected sequestration must be positive");
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");
        require(!usedIpfsHashes[_ipfsHash], "IPFS hash already used");

        projectCounter++;
        uint256 projectId = projectCounter;

        projects[projectId] = Project({
            id: projectId,
            name: _name,
            description: _description,
            location: _location,
            ecosystemType: _ecosystemType,
            projectType: _projectType,
            expectedSequestration: _expectedSequestration,
            actualSequestration: 0,
            owner: msg.sender,
            status: ProjectStatus.Draft,
            createdAt: block.timestamp,
            verifiedAt: 0,
            verificationNotes: "",
            ipfsHash: _ipfsHash
        });

        userProjects[msg.sender].push(projectId);
        usedIpfsHashes[_ipfsHash] = true;

        emit ProjectRegistered(projectId, msg.sender, _name, _ecosystemType);

        return projectId;
    }

    /**
     * @dev Submit project for verification
     */
    function submitProject(uint256 _projectId) 
        external 
        projectExists(_projectId)
        onlyProjectOwner(_projectId)
        whenNotPaused 
    {
        require(projects[_projectId].status == ProjectStatus.Draft, "Project already submitted");
        
        projects[_projectId].status = ProjectStatus.Submitted;
        
        emit ProjectUpdated(_projectId, msg.sender, ProjectStatus.Submitted);
    }

    /**
     * @dev Verify a project (only verifiers)
     */
    function verifyProject(
        uint256 _projectId,
        bool _approved,
        string memory _notes,
        uint256 _actualSequestration,
        uint256 _carbonCreditsToIssue
    ) 
        external 
        onlyRole(VERIFIER_ROLE)
        projectExists(_projectId)
        whenNotPaused 
    {
        require(projects[_projectId].status == ProjectStatus.Submitted, "Project not submitted");
        require(_carbonCreditsToIssue <= _actualSequestration, "Cannot issue more credits than actual sequestration");

        projects[_projectId].status = _approved ? ProjectStatus.Approved : ProjectStatus.Rejected;
        projects[_projectId].actualSequestration = _actualSequestration;
        projects[_projectId].verifiedAt = block.timestamp;
        projects[_projectId].verificationNotes = _notes;

        verificationCounter++;
        verifications[verificationCounter] = Verification({
            projectId: _projectId,
            verifier: msg.sender,
            approved: _approved,
            notes: _notes,
            timestamp: block.timestamp,
            carbonCreditsIssued: _carbonCreditsToIssue
        });

        // Mint carbon credits if approved
        if (_approved && _carbonCreditsToIssue > 0) {
            carbonCreditToken.mint(projects[_projectId].owner, _carbonCreditsToIssue * 1e18);
            emit CarbonCreditsMinted(_projectId, projects[_projectId].owner, _carbonCreditsToIssue);
        }

        emit ProjectVerified(_projectId, msg.sender, _approved, _carbonCreditsToIssue);
    }

    /**
     * @dev Update project information (only project owner)
     */
    function updateProject(
        uint256 _projectId,
        string memory _name,
        string memory _description,
        string memory _location,
        uint256 _expectedSequestration
    ) 
        external 
        projectExists(_projectId)
        onlyProjectOwner(_projectId)
        whenNotPaused 
    {
        require(projects[_projectId].status == ProjectStatus.Draft, "Can only update draft projects");
        require(bytes(_name).length > 0, "Project name required");
        require(_expectedSequestration > 0, "Expected sequestration must be positive");

        projects[_projectId].name = _name;
        projects[_projectId].description = _description;
        projects[_projectId].location = _location;
        projects[_projectId].expectedSequestration = _expectedSequestration;

        emit ProjectUpdated(_projectId, msg.sender, projects[_projectId].status);
    }

    /**
     * @dev Suspend a project (only admin)
     */
    function suspendProject(uint256 _projectId, string memory _reason) 
        external 
        onlyRole(DEFAULT_ADMIN_ROLE)
        projectExists(_projectId)
    {
        require(projects[_projectId].status != ProjectStatus.Suspended, "Project already suspended");
        
        projects[_projectId].status = ProjectStatus.Suspended;
        
        emit ProjectSuspended(_projectId, msg.sender, _reason);
    }

    /**
     * @dev Get project details
     */
    function getProject(uint256 _projectId) 
        external 
        view 
        projectExists(_projectId)
        returns (Project memory) 
    {
        return projects[_projectId];
    }

    /**
     * @dev Get user's projects
     */
    function getUserProjects(address _user) external view returns (uint256[] memory) {
        return userProjects[_user];
    }

    /**
     * @dev Get project count
     */
    function getProjectCount() external view returns (uint256) {
        return projectCounter;
    }

    /**
     * @dev Get verification details
     */
    function getVerification(uint256 _verificationId) external view returns (Verification memory) {
        require(_verificationId > 0 && _verificationId <= verificationCounter, "Verification does not exist");
        return verifications[_verificationId];
    }

    /**
     * @dev Get projects by status
     */
    function getProjectsByStatus(ProjectStatus _status) external view returns (uint256[] memory) {
        uint256[] memory result = new uint256[](projectCounter);
        uint256 count = 0;

        for (uint256 i = 1; i <= projectCounter; i++) {
            if (projects[i].status == _status) {
                result[count] = i;
                count++;
            }
        }

        // Resize array to actual count
        uint256[] memory finalResult = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            finalResult[i] = result[i];
        }

        return finalResult;
    }

    /**
     * @dev Pause contract (only admin)
     */
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    /**
     * @dev Unpause contract (only admin)
     */
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }

    /**
     * @dev Grant verifier role (only admin)
     */
    function grantVerifierRole(address _verifier) external onlyRole(DEFAULT_ADMIN_ROLE) {
        grantRole(VERIFIER_ROLE, _verifier);
    }

    /**
     * @dev Revoke verifier role (only admin)
     */
    function revokeVerifierRole(address _verifier) external onlyRole(DEFAULT_ADMIN_ROLE) {
        revokeRole(VERIFIER_ROLE, _verifier);
    }
}