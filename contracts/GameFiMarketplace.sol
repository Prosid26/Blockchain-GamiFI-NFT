// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/// @title GameFi NFT Marketplace
/// @author Siddhesh Narvekar
contract GameFiMarketplace is ReentrancyGuard {
    using Counters for Counters.Counter;

    Counters.Counter private _itemIds;
    Counters.Counter private _itemsSold;

    address payable public owner;
    uint256 public listingFee = 0.001 ether;

    struct MarketItem {
        uint256 itemId;
        address nftContract;
        uint256 tokenId;
        address payable seller;
        address payable owner;
        uint256 price;
        bool sold;
        bool active;
    }

    // itemId => MarketItem
    mapping(uint256 => MarketItem) public idToMarketItem;

    event MarketItemCreated(
        uint256 indexed itemId,
        address indexed nftContract,
        uint256 indexed tokenId,
        address seller,
        address owner,
        uint256 price
    );

    event MarketItemSold(
        uint256 indexed itemId,
        address indexed nftContract,
        uint256 indexed tokenId,
        address seller,
        address buyer,
        uint256 price
    );

    event MarketItemCancelled(
        uint256 indexed itemId,
        uint256 indexed tokenId,
        address seller
    );

    constructor() {
        owner = payable(msg.sender);
    }

    function getListingFee() public view returns (uint256) {
        return listingFee;
    }

    /// @notice List an NFT for sale on the marketplace
    function listItem(
        address nftContract,
        uint256 tokenId,
        uint256 price
    ) public payable nonReentrant {
        require(price > 0, "Price must be greater than zero");
        require(msg.value == listingFee, "Must pay listing fee");

        _itemIds.increment();
        uint256 itemId = _itemIds.current();

        idToMarketItem[itemId] = MarketItem({
            itemId: itemId,
            nftContract: nftContract,
            tokenId: tokenId,
            seller: payable(msg.sender),
            owner: payable(address(0)),
            price: price,
            sold: false,
            active: true
        });

        IERC721(nftContract).transferFrom(msg.sender, address(this), tokenId);

        emit MarketItemCreated(itemId, nftContract, tokenId, msg.sender, address(0), price);
    }

    /// @notice Purchase a listed NFT
    function buyItem(address nftContract, uint256 itemId)
        public
        payable
        nonReentrant
    {
        MarketItem storage item = idToMarketItem[itemId];
        require(item.active, "Item not active");
        require(!item.sold, "Item already sold");
        require(msg.value == item.price, "Please submit the asking price");
        require(msg.sender != item.seller, "Seller cannot buy own item");

        item.seller.transfer(msg.value);
        IERC721(nftContract).transferFrom(address(this), msg.sender, item.tokenId);

        item.owner = payable(msg.sender);
        item.sold = true;
        item.active = false;
        _itemsSold.increment();

        // Pay listing fee to marketplace owner
        payable(owner).transfer(listingFee);

        emit MarketItemSold(itemId, nftContract, item.tokenId, item.seller, msg.sender, item.price);
    }

    /// @notice Cancel a listing and reclaim the NFT
    function cancelListing(address nftContract, uint256 itemId)
        public
        nonReentrant
    {
        MarketItem storage item = idToMarketItem[itemId];
        require(item.active, "Item not active");
        require(!item.sold, "Item already sold");
        require(item.seller == msg.sender, "Only seller can cancel");

        item.active = false;
        IERC721(nftContract).transferFrom(address(this), msg.sender, item.tokenId);

        emit MarketItemCancelled(itemId, item.tokenId, msg.sender);
    }

    /// @notice Fetch all active (unsold) market items
    function fetchMarketItems() public view returns (MarketItem[] memory) {
        uint256 itemCount = _itemIds.current();
        uint256 activeCount = 0;

        for (uint256 i = 1; i <= itemCount; i++) {
            if (idToMarketItem[i].active && !idToMarketItem[i].sold) {
                activeCount++;
            }
        }

        MarketItem[] memory items = new MarketItem[](activeCount);
        uint256 index = 0;
        for (uint256 i = 1; i <= itemCount; i++) {
            if (idToMarketItem[i].active && !idToMarketItem[i].sold) {
                items[index] = idToMarketItem[i];
                index++;
            }
        }
        return items;
    }

    /// @notice Fetch NFTs owned by the caller
    function fetchMyNFTs() public view returns (MarketItem[] memory) {
        uint256 itemCount = _itemIds.current();
        uint256 myCount = 0;

        for (uint256 i = 1; i <= itemCount; i++) {
            if (idToMarketItem[i].owner == msg.sender) {
                myCount++;
            }
        }

        MarketItem[] memory items = new MarketItem[](myCount);
        uint256 index = 0;
        for (uint256 i = 1; i <= itemCount; i++) {
            if (idToMarketItem[i].owner == msg.sender) {
                items[index] = idToMarketItem[i];
                index++;
            }
        }
        return items;
    }

    /// @notice Fetch items listed by the caller
    function fetchItemsListed() public view returns (MarketItem[] memory) {
        uint256 itemCount = _itemIds.current();
        uint256 myCount = 0;

        for (uint256 i = 1; i <= itemCount; i++) {
            if (idToMarketItem[i].seller == msg.sender && idToMarketItem[i].active) {
                myCount++;
            }
        }

        MarketItem[] memory items = new MarketItem[](myCount);
        uint256 index = 0;
        for (uint256 i = 1; i <= itemCount; i++) {
            if (idToMarketItem[i].seller == msg.sender && idToMarketItem[i].active) {
                items[index] = idToMarketItem[i];
                index++;
            }
        }
        return items;
    }

    function totalItems() public view returns (uint256) {
        return _itemIds.current();
    }

    function totalSold() public view returns (uint256) {
        return _itemsSold.current();
    }
}
