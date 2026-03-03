const helpers =  require("@nomicfoundation/hardhat-network-helpers");
import {ethers} from "hardhat";

const main = async() =>{
    const USDCAdress = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
    const DAIAddress = "0x6B175474E89094C44Da98b954EedeAC495271d0F";
    const UNIROUTER = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";
    const tokenHolder = "0x187fE1a8B76c60b85c00A2819152ff00Ff642386";

    await helpers.impersonateAccount(tokenHolder);
    const signer = await ethers.getSigner(tokenHolder);

    const USDC = await ethers.getContractAt(
        "IERC20",
        USDCAdress,
        signer
    );
    const DAI = await ethers.getContractAt(
        "IERC20",
        DAIAddress,
        signer
    );
    const ROUTER = await ethers.getContractAt(
        "IUniswapV2Router",
        UNIROUTER,
        signer
    );

    const USDCAmount = await ethers.parseUnits("100", 6);
    const DAIAmount = await ethers.parseUnits("100", 18);
    const USDCAmountMin = await ethers.parseUnits("90", 6);
    const DAIAmountMin = await ethers.parseUnits("90", 18);
    const deadline = Math.floor(Date.now() / 1000) + 600;

    console.log("===========Before============");
    const usdcBalanceBefore = await USDC.balanceOf(signer);
    const daiBalanceBefore = await DAI.balanceOf(signer);

    console.log("USDC Bal:", ethers.formatUnits(usdcBalanceBefore, 6));
    console.log("DAI Bal:", ethers.formatUnits(daiBalanceBefore, 18));
    
    console.log("===========After============");
    await USDC.approve(UNIROUTER, USDCAmount);
    await DAI.approve(UNIROUTER, DAIAmount);
    const transaction = await ROUTER.addLiquidity(
        USDCAdress, DAIAddress, USDCAmount, DAIAmount, USDCAmountMin, DAIAmountMin, 
        signer, deadline
    );
    await transaction.wait();

    const usdcBalanceAfter = await USDC.balanceOf(signer);
    const daiBalanceAfter = await DAI.balanceOf(signer);
    console.log("USDC:", ethers.formatUnits(usdcBalanceAfter,6));
    console.log("DAI:", ethers.formatUnits(daiBalanceAfter,18));
    

    console.log("===========Difference============");
    const usdcUsed = ethers.formatUnits(usdcBalanceBefore-usdcBalanceAfter,6);
    const daiUsed = ethers.formatUnits(daiBalanceBefore-daiBalanceAfter,18);
    console.log("USDC:", usdcUsed);
    console.log("DAI:", daiUsed);
    

}

main();