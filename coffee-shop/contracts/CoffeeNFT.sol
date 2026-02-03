// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract CoffeeNFT is ERC721URIStorage {
    IERC20 public coffeeToken;
    uint256 public nftPrice;
    uint256 public tokenCounter;

    constructor(address _tokenAddress, uint256 _price) 
        ERC721("Coffee NFT", "CNFT") 
    {
        coffeeToken = IERC20(_tokenAddress);
        nftPrice = _price;
    }

    function buyNFT(string memory _tokenURI) external {
        require(coffeeToken.balanceOf(msg.sender) >= nftPrice, "Not enough COFFEE");
        
        bool success = coffeeToken.transferFrom(msg.sender, address(this), nftPrice);
        require(success, "Transfer failed");

        uint256 newItemId = tokenCounter;
        _safeMint(msg.sender, newItemId);
        
        _setTokenURI(newItemId, _tokenURI);
        
        tokenCounter++;
    }
}