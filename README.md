\# BlockFab



\### Blockchain-Enabled Semiconductor Manufacturing Traceability Platform



BlockFab is a blockchain-based semiconductor manufacturing traceability platform designed to provide secure, transparent, and tamper-evident tracking of wafer batches throughout the fabrication process.



The system combines a modern React dashboard with a Node.js/Express backend and a Solidity smart contract deployed on a local Hardhat EVM blockchain.



\---



\## Problem Statement



Semiconductor manufacturing involves multiple fabrication and quality-control stages. Maintaining trustworthy manufacturing records across these stages is important for traceability, quality assurance, and process verification.



Traditional centralized records can be modified or become difficult to independently verify.



BlockFab demonstrates how blockchain technology can provide cryptographically verifiable manufacturing records for semiconductor wafer production.



\---



\## Key Features



\- Wafer batch registration

\- Unique digital identity for each wafer batch

\- Manufacturing process tracking

\- Lithography, etching, deposition, ion implantation, CMP and inspection records

\- Quality and yield monitoring

\- Solidity smart-contract integration

\- Blockchain transaction recording

\- Cryptographic event hashes

\- Tamper-evident manufacturing history

\- On-chain record verification

\- Blockchain ledger visualization

\- Real-time dashboard statistics

\- REST API based frontend-backend communication



\---



\## System Architecture



```text

React Frontend

&#x20;     |

&#x20;     v

Express REST API

&#x20;     |

&#x20;     v

ethers.js

&#x20;     |

&#x20;     v

JSON-RPC

&#x20;     |

&#x20;     v

Hardhat Local EVM

&#x20;     |

&#x20;     v

BlockFabLedger.sol

&#x20;     |

&#x20;     v

On-Chain Manufacturing Records

&#x20;     |

&#x20;     v

Cryptographic Verification

```



\---



\## Technology Stack



\### Frontend

\- React

\- JavaScript

\- CSS

\- Lucide React



\### Backend

\- Node.js

\- Express.js

\- REST APIs

\- JSON-based local data storage



\### Blockchain

\- Solidity

\- ethers.js

\- Hardhat

\- Local EVM blockchain

\- SHA-256 / cryptographic event hashes



\---



\## Blockchain Workflow



```text

Register Wafer Batch

&#x20;       |

&#x20;       v

Create Blockchain Identity

&#x20;       |

&#x20;       v

Record Manufacturing Event

&#x20;       |

&#x20;       v

Solidity Smart Contract

&#x20;       |

&#x20;       v

Transaction Mined

&#x20;       |

&#x20;       v

Generate Event Hash

&#x20;       |

&#x20;       v

Store Manufacturing History

&#x20;       |

&#x20;       v

Verify Event Hash On-Chain

```



\---



\## Smart Contract



The `BlockFabLedger.sol` smart contract manages semiconductor manufacturing records on the blockchain.



Major operations include:



\- Registering wafer batches

\- Recording manufacturing events

\- Maintaining event history

\- Linking manufacturing records

\- Generating verifiable event hashes

\- Verifying manufacturing records



\---



\## Manufacturing Stages



BlockFab can track processes such as:



\- Lithography

\- Etching

\- Deposition

\- Ion Implantation

\- Chemical Mechanical Planarization (CMP)

\- Inspection



\---



\## Record Verification



Every manufacturing event recorded through BlockFab receives a blockchain event hash.



The verification module checks the supplied event hash directly against the corresponding record stored by the Solidity smart contract.



```text

Wafer ID + Event Hash

&#x20;       |

&#x20;       v

BlockFab Verification API

&#x20;       |

&#x20;       v

Solidity verifyEvent()

&#x20;       |

&#x20;       v

Verified / Not Verified

```



\---



\## Project Structure



```text

BlockFab/

|

|-- contracts/

|   `-- BlockFabLedger.sol

|

|-- backend/

|   |-- server.js

|   |-- blockchain.js

|   `-- data/

|       `-- batches.json

|

|-- build/

|   |-- BlockFabLedger ABI

|   `-- BlockFabLedger Bytecode

|

|-- App.jsx

|-- style.css

|-- main.jsx

|-- deploy-contract.js

|-- hardhat.config.js

|-- package.json

`-- README.md

```



\---



\## Running the Project



\### 1. Install Dependencies



```bash

npm install

```



Install backend dependencies:



```bash

cd backend

npm install

```



\---



\### 2. Start Local Blockchain



From the project root:



```bash

npx hardhat node

```



Keep the blockchain terminal running.



\---



\### 3. Deploy Smart Contract



Compile the Solidity contract if required:



```bash

npx solcjs --bin --abi ./contracts/BlockFabLedger.sol -o ./build

```



Deploy:



```bash

node deploy-contract.js

```



Update the deployed contract address in `backend/blockchain.js` when using a fresh local blockchain.



\---



\### 4. Start Backend



```bash

cd backend

node server.js

```



Backend:



```text

http://localhost:5000

```



\---



\### 5. Start Frontend



From the project root:



```bash

npm run dev

```



Open the local URL displayed by Vite, typically:



```text

http://localhost:5173

```



\---



\## Demo Workflow



1\. Start the Hardhat blockchain.

2\. Start the Express backend.

3\. Start the React frontend.

4\. Register a new wafer batch.

5\. Record a manufacturing event.

6\. View the blockchain ledger.

7\. Copy the event hash.

8\. Open Record Verification.

9\. Enter the wafer ID and event hash.

10\. Verify the manufacturing record directly against the Solidity smart contract.



\---



\## Example Use Case



```text

Wafer Registration

&#x20;      |

&#x20;      v

3nm FinFET Wafer

&#x20;      |

&#x20;      v

Lithography

&#x20;      |

&#x20;      v

Deposition

&#x20;      |

&#x20;      v

Etching

&#x20;      |

&#x20;      v

Inspection

&#x20;      |

&#x20;      v

Quality Monitoring

&#x20;      |

&#x20;      v

Blockchain Verification

```



\---



\## Security Concept



BlockFab demonstrates how blockchain can improve manufacturing traceability through:



\- Immutable transaction history

\- Cryptographic event hashes

\- On-chain verification

\- Traceable process records

\- Tamper-evident manufacturing data



\---



\## Current Implementation



BlockFab currently uses a \*\*Hardhat local EVM blockchain\*\* for development and demonstration.



The project is a working blockchain-based prototype and is not deployed to a public production blockchain.



\---



\## Future Scope



The platform can be extended with:



\- Ethereum testnet or enterprise blockchain deployment

\- MetaMask wallet integration

\- Role-based access control

\- Supplier and foundry identities

\- QR-based wafer verification

\- IoT manufacturing equipment integration

\- AI-based yield prediction

\- IPFS-based document storage

\- Smart-contract based supply-chain tracking

\- Multi-fab semiconductor traceability



\---



\## Author



\*\*Srishti Mishra\*\*



Electronics Engineering — VLSI Design \& Technology



\---



\## Disclaimer



BlockFab is an academic/prototype implementation demonstrating blockchain-based semiconductor manufacturing traceability.

