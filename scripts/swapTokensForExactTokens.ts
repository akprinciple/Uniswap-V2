const helpers = require("@nomicfoundation/hardhat-network-helpers");
import { ethers } from "hardhat";

const main = async () => {
  const USDCAddress = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
  const DAIAddress = "0x6B175474E89094C44Da98b954EedeAC495271d0F";
  const UNIRouter = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";
  const USDCHolder = "0xf584f8728b874a6a5c7a8d4d387c9aae9172d621";

  await helpers.impersonateAccount(USDCHolder);
  const impersonatedSigner = await ethers.getSigner(USDCHolder);

  const holderAddress = await impersonatedSigner.getAddress();

  const amountOut = ethers.parseUnits("100", 18);
  const amountInMax = ethers.parseUnits("2000", 6);
  const deadline = Math.floor(Date.now() / 1000) + 60 * 10;

  const USDC = await ethers.getContractAt(
    "IERC20",
    USDCAddress,
    impersonatedSigner,
  );
  const DAI = await ethers.getContractAt(
    "IERC20",
    DAIAddress,
    impersonatedSigner,
  );
  const ROUTER = await ethers.getContractAt(
    "IUniswapV2Router",
    UNIRouter,
    impersonatedSigner,
  );

  const path = [USDCAddress, DAIAddress];
  
  console.log("==================Before================");
  const usdcBalBefore = await USDC.balanceOf(holderAddress);
  const daiBalBefore = await DAI.balanceOf(holderAddress);
  console.log("USDC Balance Before", Number(ethers.formatUnits(usdcBalBefore, 6)));
  console.log("DAI Balance Before", Number(ethers.formatUnits(daiBalBefore, 18)));
  
  console.log("==================After==================");
  await USDC.approve(UNIRouter, amountInMax);
  
  const transaction = await ROUTER.swapTokensForExactTokens(
    amountOut,
    amountInMax,
    path,
    holderAddress,
    deadline
  );
   
  await transaction.wait();
  const usdcBalAfter = await USDC.balanceOf(holderAddress);
  const daiBalAfter = await DAI.balanceOf(holderAddress);
  console.log("USDC Balance After", Number(ethers.formatUnits(usdcBalAfter, 6)));
  console.log("DAI Balance After", Number(ethers.formatUnits(daiBalAfter, 18)));
  
  console.log("==================Difference==================");
  console.log("USDC Balance Difference", Number(ethers.formatUnits(-usdcBalAfter + usdcBalBefore, 6)));
  console.log("DAI Balance Difference", Number(ethers.formatUnits(daiBalAfter - daiBalBefore, 18)));
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});