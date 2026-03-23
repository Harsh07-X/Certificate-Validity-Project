# Blockchain Certificate Verification System

A decentralized application (dApp) that allows institutions to securely issue digital certificates and enables reliable third-party verification using the Ethereum blockchain.

## Team Members & Roles
- **Harsh (Core Dev):** Smart Contract logic and security.
- **Prajwal (Backend & Research):** Infrastructure, Server logic, and deployment.
- **Omkar & Arpita (Frontend/UI):** User Interface design, frontend implementation, and documentation.

## Tech Stack
- **Blockchain:** Ethereum (Sepolia/Goerli Testnet via Remix IDE)
- **Smart Contracts:** Solidity
- **Frontend Interaction Library:** Ethers.js
- **UI:** HTML, Vanilla CSS, JS
- **Wallet Extension:** MetaMask

---

## 🚀 The Core Workflow: Hashing Data to Save Gas Fees

In Ethereum, writing data to the blockchain costs "Gas" (transaction fees). Storing large amounts of text (like a full course syllabus, PDF data, or massive strings) is incredibly expensive.

**Our solution:**
1. **Off-chain Aggregation:** On the frontend, the user inputs the certificate details (`Student Name`, `Issue Date`, `Specific Course Details`).
2. **SHA-256 Hashing:** The system concatenates these details and generates a cryptographic anomaly-free `SHA-256` hash. This creates a fixed-size footprint of the exact data (e.g., `0x8b3a...`).
3. **On-chain Storage:** We push *only* the `bytes32` hash, along with minimal metadata (the student's name and issue date) to the Smart Contract. 
4. **Tamper-Proof Verification:** Any tiny change in the physical/digital certificate would produce a completely different hash. When an employer wants to verify, they simply query the hash on our Public Portal. If the contract confirms the hash exists, the certificate is 100% authentic and issued by the valid owner.

---

## 🛠 Setup & Installation Guide

### Step 1: Smart Contract Deployment (Role: Harsh)
1. Open [Remix IDE](https://remix.ethereum.org/).
2. Create a new file `CertificateStore.sol` and paste the code from `contracts/CertificateStore.sol`.
3. Compile the contract using Solidity Compiler (`^0.8.0`).
4. Go to **Deploy & Run Transactions**:
   - Environment: Select **Injected Provider - MetaMask** (Ensure you are on Goerli/Sepolia testnet).
   - Click **Deploy** and sign the transaction in MetaMask.
5. After deployment, copy the **Contract Address** and the **ABI**. Provide these to Omkar & Arpita.

### Step 2: Frontend Setup (Role: Omkar & Arpita)
1. Open `frontend/app.js`.
2. Locate `const contractAddress = "0xYOUR_DEPLOYED_CONTRACT_ADDRESS_HERE";` at the top.
3. Replace the placeholder URL with the actual contract address deployed by Harsh.
4. Replace the `contractABI` array with the exact ABI copied from Remix IDE if changes were made.
5. Open `frontend/index.html` in a web browser, or start a local server (`npx serve` or Live Server extension).

### Step 3: Usage Pipeline (Role: Prajwal)
1. **Connect Wallet:** The Issuer clicks "Connect Wallet" on the site to sync MetaMask.
2. **Issue:** The Issuer enters details on the **Issuer Dashboard** and clicks "Issue Certificate". They must confirm the Gas fee in MetaMask. 
3. **Save Hash:** The DApp generates a transaction and provides a `Certificate Hash` in an alert box. *Save this!*
4. **Verify:** A third party goes to the **Public Verification Portal**, pastes the hash, and hits "Verify". The DApp reads the blockchain securely to confirm the certificate details.

---

*Project configured by AI Assistant for seamless team collaboration.*
