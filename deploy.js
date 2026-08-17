import hre from "hardhat";

async function main() {

  const BlockFab =
    await hre.ethers.getContractFactory(
      "BlockFab"
    );

  const blockFab =
    await BlockFab.deploy();

  await blockFab.waitForDeployment();

  console.log(
    "BlockFab deployed to:",
    await blockFab.getAddress()
  );
}

main().catch((error) => {

  console.error(error);

  process.exitCode = 1;

});