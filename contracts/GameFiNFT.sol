// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/// @title GameFi NFT - Gaming characters and weapons
/// @author Siddhesh Narvekar
contract GameFiNFT is ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;

    Counters.Counter private _tokenIds;

    // Mapping from tokenId to item name
    mapping(uint256 => string) public itemName;
    // Mapping from tokenId to item type (0=character, 1=weapon, 2=armor, 3=potion)
    mapping(uint256 => uint8) public itemType;
    // Mapping from tokenId to rarity (0=common, 1=rare, 2=epic, 3=legendary)
    mapping(uint256 => uint8) public itemRarity;

    address public marketplaceAddress;

    event NFTMinted(
        uint256 indexed tokenId,
        address indexed owner,
        string name,
        uint8 itemType,
        uint8 rarity
    );

    constructor(address _marketplace) ERC721("GameFi NFT", "GFNFT") {
        marketplaceAddress = _marketplace;
    }

    function mintNFT(
        address recipient,
        string memory tokenURI,
        string memory _itemName,
        uint8 _itemType,
        uint8 _rarity
    ) public returns (uint256) {
        require(_itemType <= 3, "Invalid item type");
        require(_rarity <= 3, "Invalid rarity");

        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();

        _mint(recipient, newTokenId);
        _setTokenURI(newTokenId, tokenURI);

        itemName[newTokenId] = _itemName;
        itemType[newTokenId] = _itemType;
        itemRarity[newTokenId] = _rarity;

        // Approve marketplace to transfer this token
        setApprovalForAll(marketplaceAddress, true);

        emit NFTMinted(newTokenId, recipient, _itemName, _itemType, _rarity);
        return newTokenId;
    }

    function totalSupply() public view returns (uint256) {
        return _tokenIds.current();
    }

    function updateMarketplace(address _marketplace) public onlyOwner {
        marketplaceAddress = _marketplace;
    }
}
