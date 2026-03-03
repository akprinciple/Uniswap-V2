const helpers = require("@nomicfoundation/hardhat-network-helpers");
import { ethers } from "hardhat";

const main = async () => {
  const USDCAddress = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
  const WETHAddress = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2";
  const UNIRouter = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";
  const TokenHolder = "0xf584f8728b874a6a5c7a8d4d387c9aae9172d621";

  await helpers.impersonateAccount(TokenHolder);
  const impersonatedSigner = await ethers.getSigner(TokenHolder);

  const amountUSDC = ethers.parseUnits("1200", 6);
  const amountWETH = ethers.parseEther("0.5");
  const amountUSDCMin = ethers.parseUnits("900", 6);
  const amountWETHMin = ethers.parseEther("0.4");
  const deadline = Math.floor(Date.now() / 1000) + 60 * 10;

  const USDC = await ethers.getContractAt(
    "IERC20",
    USDCAddress,
    impersonatedSigner,
  );
  
  const ROUTER = await ethers.getContractAt(
    "IUniswapV2Router",
    UNIRouter,
    impersonatedSigner,
  );

  await USDC.approve(UNIRouter, amountUSDC);

  const usdcBalBefore = await USDC.balanceOf(impersonatedSigner.address);
  const WETHBalBefore = await ethers.provider.getBalance(impersonatedSigner.address);
  console.log(
    "=================Before========================================",
  );

  console.log("USDC Balance before adding liquidity:", Number(usdcBalBefore));
  console.log("WETH Balance before adding liquidity:", Number(WETHBalBefore));

  const tx = await ROUTER.addLiquidityETH(
    USDCAddress,
    amountUSDC,
    amountUSDCMin,
    amountWETHMin,
    impersonatedSigner.address,
    deadline,
    {
        value: amountWETH
    }
  );

  await tx.wait();

  const usdcBalAfter = await USDC.balanceOf(impersonatedSigner);
  const wethBalAfter = await ethers.provider.getBalance(impersonatedSigner);
  console.log("=================After========================================");
  console.log("USDC Balance after adding liquidity:", Number(usdcBalAfter));
  console.log("WETH Balance after adding liquidity:", Number(wethBalAfter));
  
  console.log("=====================Difference==============================");
    const UsdcValueUsed = Number(usdcBalBefore - usdcBalAfter);
    const WethValueUsed = ethers.formatEther(WETHBalBefore - wethBalAfter);

    console.log("USDC Used:", ethers.formatUnits(UsdcValueUsed, 6));
    console.log("WETH Used:", WethValueUsed);


};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
