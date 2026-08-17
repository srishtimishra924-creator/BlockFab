const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const {
  blockchainStatus,
  batchExistsOnChain,
  registerBatchOnChain,
  recordEventOnChain,
  getOnChainEvents,
  verifyEventOnChain,
  CONTRACT_ADDRESS
} = require("./blockchain");


const app = express();

const PORT = 5000;


app.use(cors());

app.use(express.json());


/* =========================================================
   DATABASE PATH
========================================================= */

const DATA_DIR =
  path.join(
    __dirname,
    "data"
  );


const DATA_FILE =
  path.join(
    DATA_DIR,
    "batches.json"
  );


/* =========================================================
   DATABASE HELPERS
========================================================= */

function ensureDatabase() {

  if (
    !fs.existsSync(
      DATA_DIR
    )
  ) {

    fs.mkdirSync(
      DATA_DIR,
      {
        recursive: true
      }
    );
  }


  if (
    !fs.existsSync(
      DATA_FILE
    )
  ) {

    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify(
        [],
        null,
        2
      )
    );
  }
}


function readBatches() {

  ensureDatabase();


  try {

    return JSON.parse(
      fs.readFileSync(
        DATA_FILE,
        "utf8"
      )
    );

  } catch (error) {

    console.error(
      "Database read error:",
      error
    );

    return [];
  }
}


function saveBatches(
  batches
) {

  ensureDatabase();


  fs.writeFileSync(

    DATA_FILE,

    JSON.stringify(
      batches,
      null,
      2
    )

  );
}


/* =========================================================
   ROOT
========================================================= */

app.get(
  "/",
  async (req, res) => {

    const chain =
      await blockchainStatus();


    res.json({

      application:
        "BlockFab",

      backend:
        "online",

      blockchain:
        chain,

      contractAddress:
        CONTRACT_ADDRESS

    });
  }
);


/* =========================================================
   HEALTH
========================================================= */

app.get(
  "/api/health",
  async (req, res) => {

    const chain =
      await blockchainStatus();


    res.json({

      application:
        "BlockFab",

      backend:
        "online",

      blockchain:
        chain

    });
  }
);


/* =========================================================
   BLOCKCHAIN STATUS
========================================================= */

app.get(
  "/api/blockchain/status",
  async (req, res) => {

    const result =
      await blockchainStatus();


    res.json(
      result
    );
  }
);


/* =========================================================
   DASHBOARD
========================================================= */

app.get(
  "/api/dashboard",
  async (req, res) => {

    const batches =
      readBatches();


    const totalBatches =
      batches.length;


    const activeBatches =
      batches.filter(
        (batch) =>
          batch.status !==
          "Completed"
      ).length;


    const completedBatches =
      batches.filter(
        (batch) =>
          batch.status ===
          "Completed"
      ).length;


    const averageYield =
      totalBatches
        ? (
            batches.reduce(
              (sum, batch) =>
                sum +
                Number(
                  batch.yield ||
                  0
                ),
              0
            ) /
            totalBatches
          ).toFixed(1)
        : "0.0";


    const blockchainRecords =
      batches.reduce(

        (total, batch) =>
          total +
          (
            batch.events
              ? batch.events.length
              : 0
          ),

        0
      );


    const chain =
      await blockchainStatus();


    res.json({

      totalBatches,

      activeBatches,

      completedBatches,

      averageYield,

      blockchainRecords,

      blockchainConnected:
        chain.connected,

      currentBlock:
        chain.blockNumber,

      contractAddress:
        CONTRACT_ADDRESS

    });
  }
);


/* =========================================================
   GET ALL BATCHES
========================================================= */

app.get(
  "/api/batches",
  (req, res) => {

    res.json(
      readBatches()
    );
  }
);


/* =========================================================
   GET SINGLE BATCH
========================================================= */

app.get(
  "/api/batches/:id",
  (req, res) => {

    const batches =
      readBatches();


    const requested =
      String(
        req.params.id
      ).trim();


    const batch =
      batches.find(
        (item) =>
          item.id ===
            requested ||
          item.waferId ===
            requested
      );


    if (!batch) {

      return res
        .status(404)
        .json({

          message:
            "Batch not found"

        });
    }


    res.json(
      batch
    );
  }
);


/* =========================================================
   REGISTER BATCH
========================================================= */

app.post(
  "/api/batches",
  async (req, res) => {

    try {

      const batches =
        readBatches();


      const {
        waferId,
        product,
        technology,
        customer
      } = req.body;


      if (
        !waferId ||
        !product ||
        !technology
      ) {

        return res
          .status(400)
          .json({

            message:
              "Wafer ID, product and technology are required."

          });
      }


      const cleanWaferId =
        String(
          waferId
        ).trim();


      const duplicate =
        batches.find(
          (item) =>
            String(
              item.waferId
            ).toLowerCase() ===
            cleanWaferId
              .toLowerCase()
        );


      if (duplicate) {

        return res
          .status(409)
          .json({

            message:
              "Wafer ID already exists."

          });
      }


      const timestamp =
        new Date()
          .toISOString();


      const batch = {

        id:
          `BF-${Date.now()}`,

        waferId:
          cleanWaferId,

        product:
          String(
            product
          ).trim(),

        technology:
          String(
            technology
          ).trim(),

        customer:
          String(
            customer ||
            "Internal"
          ).trim(),

        location:
          "Fab-01",

        status:
          "Registered",

        yield:
          0,

        createdAt:
          timestamp,

        contractAddress:
          CONTRACT_ADDRESS,

        blockchain: {},

        events: []
      };


      /* -----------------------------------------
         REGISTER ACTUAL SOLIDITY BATCH
      ----------------------------------------- */

      const registration =
        await registerBatchOnChain(
          batch
        );


      batch.blockchain = {

        registered:
          true,

        transactionHash:
          registration
            .transactionHash,

        blockNumber:
          registration
            .blockNumber,

        contractAddress:
          CONTRACT_ADDRESS

      };


      /*
        IMPORTANT:
        registerBatch itself does not add an item
        to contract batchEvents[].

        So create a real on-chain "Wafer Created"
        manufacturing event too, giving us a
        verifiable bytes32 eventHash.
      */


      const creation =
        await recordEventOnChain(

          batch,

          "Wafer Created",

          "Wafer batch registered on BlockFab Solidity blockchain."

        );


      batch.events.push({

        type:
          "Wafer Created",

        description:
          "Wafer batch registered on BlockFab Solidity blockchain.",

        timestamp,

        /*
          IMPORTANT:
          This is the REAL Solidity bytes32
          event hash returned by contract.
        */

        hash:
          creation.eventHash,

        eventHash:
          creation.eventHash,

        previousHash:
          creation.previousHash,

        transactionHash:
          creation
            .transactionHash,

        blockNumber:
          creation
            .blockNumber,

        contractAddress:
          CONTRACT_ADDRESS,

        recordedBy:
          creation.recordedBy,

        onChain:
          true

      });


      batches.push(
        batch
      );


      saveBatches(
        batches
      );


      res
        .status(201)
        .json(
          batch
        );


    } catch (error) {

      console.error(
        "REGISTER BATCH ERROR:",
        error
      );


      res
        .status(500)
        .json({

          message:
            "Blockchain batch registration failed",

          error:
            error.shortMessage ||
            error.message

        });
    }
  }
);


/* =========================================================
   MANUFACTURING EVENT
========================================================= */

app.post(
  "/api/batches/:id/events",
  async (req, res) => {

    try {

      const batches =
        readBatches();


      const batch =
        batches.find(
          (item) =>
            item.id ===
            req.params.id
        );


      if (!batch) {

        return res
          .status(404)
          .json({

            message:
              "Batch not found"

          });
      }


      const {
        type,
        description
      } = req.body;


      if (!type) {

        return res
          .status(400)
          .json({

            message:
              "Event type is required."

          });
      }


      const cleanDescription =
        String(
          description ||
          `${type} process completed successfully.`
        ).trim();


      /*
        recordEventOnChain will also auto-register
        an old JSON-only batch if necessary.
      */

      const chainEvent =
        await recordEventOnChain(

          batch,

          String(type).trim(),

          cleanDescription

        );


      const event = {

        type:
          String(type).trim(),

        description:
          cleanDescription,

        timestamp:
          new Date()
            .toISOString(),

        /*
          This is the value shown in Ledger and
          expected by Solidity verifyEvent().
        */

        hash:
          chainEvent.eventHash,

        eventHash:
          chainEvent.eventHash,

        previousHash:
          chainEvent.previousHash,

        transactionHash:
          chainEvent
            .transactionHash,

        blockNumber:
          chainEvent
            .blockNumber,

        contractAddress:
          CONTRACT_ADDRESS,

        recordedBy:
          chainEvent.recordedBy,

        onChain:
          true

      };


      batch.events.push(
        event
      );


      if (
        String(type)
          .trim()
          .toLowerCase() ===
        "inspection"
      ) {

        batch.status =
          "Completed";

      } else {

        batch.status =
          "In Production";
      }


      saveBatches(
        batches
      );


      console.log(
        "Saved Solidity Event Hash:",
        event.hash
      );


      res
        .status(201)
        .json(
          event
        );


    } catch (error) {

      console.error(
        "MANUFACTURING BLOCKCHAIN ERROR:",
        error
      );


      res
        .status(500)
        .json({

          message:
            "Blockchain manufacturing transaction failed",

          error:
            error.shortMessage ||
            error.message

        });
    }
  }
);


/* =========================================================
   UPDATE YIELD
========================================================= */

app.patch(
  "/api/batches/:id/yield",
  (req, res) => {

    try {

      const batches =
        readBatches();


      const batch =
        batches.find(
          (item) =>
            item.id ===
            req.params.id
        );


      if (!batch) {

        return res
          .status(404)
          .json({

            message:
              "Batch not found"

          });
      }


      const value =
        Number(
          req.body.yield
        );


      if (
        Number.isNaN(
          value
        ) ||
        value < 0 ||
        value > 100
      ) {

        return res
          .status(400)
          .json({

            message:
              "Yield must be between 0 and 100."

          });
      }


      batch.yield =
        value;


      saveBatches(
        batches
      );


      res.json(
        batch
      );


    } catch (error) {

      console.error(
        "Yield error:",
        error
      );


      res
        .status(500)
        .json({

          message:
            "Unable to update yield."

        });
    }
  }
);


/* =========================================================
   READ REAL SOLIDITY EVENTS
========================================================= */

app.get(
  "/api/blockchain/events/:id",
  async (req, res) => {

    try {

      const batches =
        readBatches();


      const requested =
        String(
          req.params.id
        ).trim();


      const batch =
        batches.find(
          (item) =>
            item.id ===
              requested ||
            item.waferId ===
              requested
        );


      if (!batch) {

        return res
          .status(404)
          .json({

            message:
              "Batch not found"

          });
      }


      const events =
        await getOnChainEvents(
          batch.id
        );


      res.json({

        batchId:
          batch.id,

        waferId:
          batch.waferId,

        contractAddress:
          CONTRACT_ADDRESS,

        eventCount:
          events.length,

        events

      });


    } catch (error) {

      console.error(
        "GET BLOCKCHAIN EVENTS ERROR:",
        error
      );


      res
        .status(500)
        .json({

          message:
            "Unable to read Solidity events",

          error:
            error.shortMessage ||
            error.message

        });
    }
  }
);


/* =========================================================
   VERIFY — DIRECT SOLIDITY VERIFICATION
========================================================= */

app.post(
  "/api/verify",
  async (req, res) => {

    try {

      const {
        batchId,
        hash
      } = req.body;


      const enteredId =
        String(
          batchId ||
          ""
        ).trim();


      const enteredHash =
        String(
          hash ||
          ""
        ).trim();


      if (
        !enteredId ||
        !enteredHash
      ) {

        return res.json({

          verified:
            false,

          message:
            "Batch/Wafer ID and event hash are required."

        });
      }


      /*
        Solidity verifyEvent expects bytes32.
        A normal bytes32 hex string:
        0x + 64 hex characters = 66 chars.
      */

      if (
        !/^0x[a-fA-F0-9]{64}$/
          .test(
            enteredHash
          )
      ) {

        return res.json({

          verified:
            false,

          message:
            "Invalid Solidity event hash. Copy the Event Hash from Blockchain Ledger."

        });
      }


      const batches =
        readBatches();


      const batch =
        batches.find(
          (item) =>
            String(
              item.id
            ).toLowerCase() ===
              enteredId
                .toLowerCase() ||
            String(
              item.waferId
            ).toLowerCase() ===
              enteredId
                .toLowerCase()
        );


      if (!batch) {

        return res.json({

          verified:
            false,

          message:
            "Batch/Wafer ID not found."

        });
      }


      const exists =
        await batchExistsOnChain(
          batch.id
        );


      if (!exists) {

        return res.json({

          verified:
            false,

          message:
            "Batch is not registered on the current Solidity contract."

        });
      }


      const verified =
        await verifyEventOnChain(

          batch.id,

          enteredHash

        );


      if (!verified) {

        return res.json({

          verified:
            false,

          message:
            "Event hash was not found on the Solidity blockchain.",

          batchId:
            batch.id,

          waferId:
            batch.waferId,

          contractAddress:
            CONTRACT_ADDRESS

        });
      }


      /*
        Find actual event metadata to return too.
      */

      const onChainEvents =
        await getOnChainEvents(
          batch.id
        );


      const matched =
        onChainEvents.find(
          (event) =>
            String(
              event.eventHash
            ).toLowerCase() ===
            enteredHash
              .toLowerCase()
        );


      res.json({

        verified:
          true,

        message:
          "Record verified directly from Solidity blockchain.",

        batchId:
          batch.id,

        waferId:
          batch.waferId,

        eventType:
          matched
            ? matched.type
            : null,

        eventHash:
          enteredHash,

        contractAddress:
          CONTRACT_ADDRESS

      });


    } catch (error) {

      console.error(
        "VERIFY BLOCKCHAIN ERROR:",
        error
      );


      res
        .status(500)
        .json({

          verified:
            false,

          message:
            "Blockchain verification failed.",

          error:
            error.shortMessage ||
            error.message

        });
    }
  }
);


/* =========================================================
   404
========================================================= */

app.use(
  (req, res) => {

    res
      .status(404)
      .json({

        message:
          "API endpoint not found",

        endpoint:
          req.originalUrl

      });
  }
);


/* =========================================================
   START SERVER
========================================================= */

ensureDatabase();


app.listen(
  PORT,
  async () => {

    console.log("");
    console.log(
      "========================================"
    );

    console.log(
      "      BLOCKFAB FINAL BLOCKCHAIN API"
    );

    console.log(
      "========================================"
    );

    console.log(
      `API: http://localhost:${PORT}`
    );

    console.log(
      `Contract: ${CONTRACT_ADDRESS}`
    );


    const status =
      await blockchainStatus();


    console.log(
      "Blockchain:",
      status.connected
        ? "CONNECTED"
        : "DISCONNECTED"
    );


    if (
      status.connected
    ) {

      console.log(
        "Current Block:",
        status.blockNumber
      );
    }


    if (
      !status.connected &&
      status.error
    ) {

      console.log(
        "Blockchain Error:",
        status.error
      );
    }


    console.log(
      "========================================"
    );

    console.log("");
  }
);