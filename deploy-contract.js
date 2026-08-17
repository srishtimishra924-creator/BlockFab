import { ethers } from "ethers";
import fs from "fs";

const provider = new ethers.JsonRpcProvider(
  "http://127.0.0.1:8545"
);

const signer = await provider.getSigner(0);

const abi = JSON.parse(
  fs.readFileSync(
    "./build/contracts_BlockFabLedger_sol_BlockFabLedger.abi",
    "utf8"
  )
);

let bytecode = fs
  .readFileSync(
    "./build/contracts_BlockFabLedger_sol_BlockFabLedger.bin",
    "utf8"
  )
  .trim();

if (!bytecode.startsWith("0x")) {
  bytecode = "0x" + bytecode;
}

console.log("Deploying BlockFabLedger...");

const factory = new ethers.ContractFactory(
  abi,
  bytecode,
  signer
);

const contract = await factory.deploy();

await contract.waitForDeployment();

const address = await contract.getAddress();

console.log("");
console.log("=================================");
console.log("BLOCKFAB CONTRACT DEPLOYED");
console.log("=================================");
console.log("Contract Address:", address);
console.log("=================================");