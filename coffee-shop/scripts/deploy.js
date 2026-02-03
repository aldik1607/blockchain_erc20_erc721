const hre = require("hardhat");

async function main() {
  const [owner, user] = await hre.ethers.getSigners();
  console.log("--------------------------------------------------");
  console.log("Деплой выполняется с аккаунта:", owner.address);
  console.log("--------------------------------------------------");

  const CoffeeToken = await hre.ethers.getContractFactory("CoffeeToken");
  const token = await CoffeeToken.deploy();
  await token.waitForDeployment(); 
  const tokenAddress = await token.getAddress();
  console.log("1. CoffeeToken задеплоен по адресу:", tokenAddress);

  
  const nftPrice = hre.ethers.parseUnits("100", 18);
  const CoffeeNFT = await hre.ethers.getContractFactory("CoffeeNFT");
  const nft = await CoffeeNFT.deploy(tokenAddress, nftPrice);
  await nft.waitForDeployment();
  const nftAddress = await nft.getAddress();
  console.log("2. CoffeeNFT задеплоен по адресу:", nftAddress);

  console.log("\n--- ЗАПУСК ТЕСТОВОЙ ЛОГИКИ ---");

  const mintAmount = hre.ethers.parseUnits("500", 18);
  await token.mint(user.address, mintAmount);
  console.log(`Пользователю ${user.address} начислено 500 COFFEE`);

  
  const userTokenContract = token.connect(user); 
  const approveTx = await userTokenContract.approve(nftAddress, nftPrice);
  await approveTx.wait();
  console.log("Пользователь разрешил (approve) списать 100 токенов контракту NFT");

  
  const userNftContract = nft.connect(user); 
  console.log("Пользователь вызывает функцию buyNFT()...");
  const testURI = "ipfs://bafkreig6zr55mearzjwdo7irfxsb22yrwgeiba4behwdvvxgdld4ae52na"; 
  const buyTx = await userNftContract.buyNFT(testURI);  await buyTx.wait();
  console.log("Транзакция прошла! NFT успешно куплен.");


  const userBalance = await nft.balanceOf(user.address);
  const shopBalance = await token.balanceOf(nftAddress);

  console.log("\n--- ИТОГИ ТЕСТА ---");
  console.log("NFT на кошельке пользователя:", userBalance.toString());
  console.log("Токенов заблокировано в контракте магазина:", hre.ethers.formatUnits(shopBalance, 18));
  console.log("--------------------------------------------------");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});