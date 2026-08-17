const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

/* =========================================================
   BLOCKCHAIN CONFIG
========================================================= */

const RPC_URL = "http://127.0.0.1:8545";

const CONTRACT_ADDRESS =
  "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

const ABI_PATH = path.join(
  __dirname,
  "..",
  "build",
  "contracts_BlockFabLedger_sol_BlockFabLedger.abi"
);

if (!fs.existsSync(ABI_PATH)) {
  throw new Error(
    `BlockFab ABI file not found: ${ABI_PATH}`
  );
}

const abi = JSON.parse(
  fs.readFileSync(ABI_PATH, "utf8")
);

const provider =
  new ethers.JsonRpcProvider(RPC_URL);


/* =========================================================
   CONTRACT
========================================================= */

async function getContract() {

  const signer =
    await provider.getSigner(0);

  return new ethers.Contract(
    CONTRACT_ADDRESS,
    abi,
    signer
  );
}


/* =========================================================
   BLOCKCHAIN STATUS
========================================================= */

async function blockchainStatus() {

  try {

    const blockNumber =
      await provider.getBlockNumber();

    const code =
      await provider.getCode(
        CONTRACT_ADDRESS
      );

    return {
      connected:
        code !== "0x",

      blockNumber,

      contractAddress:
        CONTRACT_ADDRESS
    };

  } catch (error) {

    return {
      connected: false,

      contractAddress:
        CONTRACT_ADDRESS,

      error:
        error.shortMessage ||
        error.message
    };
  }
}


/* =========================================================
   CHECK BATCH
========================================================= */

async function batchExistsOnChain(batchId) {

  try {

    const contract =
      await getContract();

    const fn =
      contract.getFunction(
        "getBatch(string)"
      );

    const result =
      await fn.staticCall(
        batchId
      );

    return Boolean(
      result[5]
    );

  } catch (error) {

    console.error(
      "batchExistsOnChain:",
      error.shortMessage ||
      error.message
    );

    return false;
  }
}


/* =========================================================
   REGISTER BATCH
========================================================= */

async function registerBatchOnChain(batch) {

  const contract =
    await getContract();

  const exists =
    await batchExistsOnChain(
      batch.id
    );

  if (exists) {

    console.log(
      "Batch already exists on-chain:",
      batch.id
    );

    return {
      alreadyExists: true,
      transactionHash: null,
      blockNumber: null,
      contractAddress:
        CONTRACT_ADDRESS
    };
  }

  console.log(
    "Registering batch on-chain:",
    batch.id
  );

  const fn =
    contract.getFunction(
      "registerBatch(string,string,string,string,string)"
    );

  const tx =
    await fn(
      batch.id,
      batch.waferId,
      batch.product,
      batch.technology,
      batch.customer ||
        "Internal"
    );

  console.log(
    "Register TX:",
    tx.hash
  );

  const receipt =
    await tx.wait();

  console.log(
    "Batch registered in block:",
    receipt.blockNumber
  );

  return {
    alreadyExists: false,

    transactionHash:
      tx.hash,

    blockNumber:
      receipt.blockNumber,

    contractAddress:
      CONTRACT_ADDRESS
  };
}


/* =========================================================
   RECORD EVENT
========================================================= */

async function recordEventOnChain(
  batch,
  eventType,
  description
) {

  const contract =
    await getContract();

  let exists =
    await batchExistsOnChain(
      batch.id
    );

  /*
    Old JSON batches may not exist on the
    currently running Solidity contract.

    Auto-register them first.
  */

  if (!exists) {

    console.log(
      "Batch missing on-chain. Auto-registering:",
      batch.id
    );

    await registerBatchOnChain(
      batch
    );

    exists =
      await batchExistsOnChain(
        batch.id
      );
  }


  if (!exists) {

    throw new Error(
      "Unable to register batch on Solidity contract."
    );
  }


  console.log(
    "Recording event:",
    batch.id,
    eventType
  );


  const recordFn =
    contract.getFunction(
      "recordEvent(string,string,string)"
    );


  const tx =
    await recordFn(
      batch.id,
      eventType,
      description
    );


  console.log(
    "Event TX:",
    tx.hash
  );


  const receipt =
    await tx.wait();


  console.log(
    "Event mined in block:",
    receipt.blockNumber
  );


  /* Get event count */

  const countFn =
    contract.getFunction(
      "getEventCount(string)"
    );


  const count =
    await countFn.staticCall(
      batch.id
    );


  const index =
    Number(count) - 1;


  /*
    IMPORTANT:
    Solidity has getEvent(), while ethers
    Contract itself also has getEvent().
    Use full Solidity function signature.
  */

  const getEventFn =
    contract.getFunction(
      "getEvent(string,uint256)"
    );


  const eventData =
    await getEventFn.staticCall(
      batch.id,
      index
    );


  return {

    batchId:
      eventData[0],

    eventType:
      eventData[1],

    description:
      eventData[2],

    timestamp:
      Number(eventData[3]),

    previousHash:
      eventData[4],

    eventHash:
      eventData[5],

    recordedBy:
      eventData[6],

    transactionHash:
      tx.hash,

    blockNumber:
      receipt.blockNumber,

    contractAddress:
      CONTRACT_ADDRESS
  };
}


/* =========================================================
   GET ALL ON-CHAIN EVENTS
========================================================= */

async function getOnChainEvents(
  batchId
) {

  const contract =
    await getContract();


  const exists =
    await batchExistsOnChain(
      batchId
    );


  if (!exists) {
    return [];
  }


  const countFn =
    contract.getFunction(
      "getEventCount(string)"
    );


  const count =
    await countFn.staticCall(
      batchId
    );


  const total =
    Number(count);


  const getEventFn =
    contract.getFunction(
      "getEvent(string,uint256)"
    );


  const events = [];


  for (
    let i = 0;
    i < total;
    i++
  ) {

    const eventData =
      await getEventFn.staticCall(
        batchId,
        i
      );


    events.push({

      batchId:
        eventData[0],

      type:
        eventData[1],

      description:
        eventData[2],

      timestamp:
        Number(eventData[3]),

      previousHash:
        eventData[4],

      eventHash:
        eventData[5],

      recordedBy:
        eventData[6]

    });
  }


  return events;
}


/* =========================================================
   VERIFY EVENT
========================================================= */

async function verifyEventOnChain(
  batchId,
  hash
) {

  try {

    const contract =
      await getContract();


    const exists =
      await batchExistsOnChain(
        batchId
      );


    if (!exists) {
      return false;
    }


    const verifyFn =
      contract.getFunction(
        "verifyEvent(string,bytes32)"
      );


    const verified =
      await verifyFn.staticCall(
        batchId,
        hash
      );


    return Boolean(
      verified
    );

  } catch (error) {

    console.error(
      "verifyEventOnChain:",
      error.shortMessage ||
      error.message
    );

    return false;
  }
}


/* =========================================================
   EXPORT
========================================================= */

module.exports = {

  blockchainStatus,

  batchExistsOnChain,

  registerBatchOnChain,

  recordEventOnChain,

  getOnChainEvents,

  verifyEventOnChain,

  CONTRACT_ADDRESS
};