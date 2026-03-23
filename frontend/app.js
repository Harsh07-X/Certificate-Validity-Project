// --- 1. CONFIGURATION ---
// Contract details deployed by you
const CONTRACT_ADDRESS = "0xCe1f2d63377Fed90eE2931572df56837Da15b6C4";
const CONTRACT_ABI = [
	{
		"inputs": [
			{ "internalType": "string", "name": "_id", "type": "string" },
			{ "internalType": "string", "name": "_name", "type": "string" },
			{ "internalType": "string", "name": "_course", "type": "string" }
		],
		"name": "issueCertificate",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"inputs": [
			{ "internalType": "bytes32", "name": "", "type": "bytes32" }
		],
		"name": "certificates",
		"outputs": [
			{ "internalType": "string", "name": "studentName", "type": "string" },
			{ "internalType": "string", "name": "course", "type": "string" },
			{ "internalType": "uint256", "name": "date", "type": "uint256" },
			{ "internalType": "bool", "name": "isValid", "type": "bool" }
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "owner",
		"outputs": [
			{ "internalType": "address", "name": "", "type": "address" }
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{ "internalType": "string", "name": "_id", "type": "string" }
		],
		"name": "verifyCertificate",
		"outputs": [
			{ "internalType": "string", "name": "", "type": "string" },
			{ "internalType": "string", "name": "", "type": "string" },
			{ "internalType": "uint256", "name": "", "type": "uint256" }
		],
		"stateMutability": "view",
		"type": "function"
	}
];

// --- 2. GLOBAL VARIABLES ---
let provider;
let signer;
let contract;

// --- 3. DOM ELEMENTS ---
const btnConnect = document.getElementById("btnConnect");
const walletAddressDisplay = document.getElementById("walletAddress");

// Issuer DOM
const issueInputId = document.getElementById("issueInputId");
const issueInputName = document.getElementById("issueInputName");
const issueInputCourse = document.getElementById("issueInputCourse");
const btnIssue = document.getElementById("btnIssue");
const issueStatus = document.getElementById("issueStatus");
const issueSpinner = document.getElementById("issueSpinner");
const issueMessage = document.getElementById("issueMessage");

// Verification DOM
const verifyInputId = document.getElementById("verifyInputId");
const btnVerify = document.getElementById("btnVerify");
const verifyStatus = document.getElementById("verifyStatus");
const verifySpinner = document.getElementById("verifySpinner");
const verifyMessage = document.getElementById("verifyMessage");
const verifyResultCard = document.getElementById("verifyResultCard");
const resName = document.getElementById("resName");
const resCourse = document.getElementById("resCourse");
const resDate = document.getElementById("resDate");

// --- 4. HELPER FUNCTIONS ---
function setStatus(element, spinner, msgElement, message, type) {
	element.classList.remove("hidden");

	// Clean old state classes
	msgElement.className = "";

	if (type === "loading") {
		spinner.classList.remove("hidden");
		msgElement.classList.add("info-text");
	} else if (type === "success") {
		spinner.classList.add("hidden");
		msgElement.classList.add("success-text");
	} else if (type === "error") {
		spinner.classList.add("hidden");
		msgElement.classList.add("error-text");
	}

	msgElement.textContent = message;
}

// --- 5. LOGIC & EVENT LISTENERS ---

// Connect Wallet
btnConnect.addEventListener("click", async () => {
	if (typeof window.ethereum === "undefined") {
		alert("MetaMask is not installed. Please install it to use this DApp.");
		return;
	}

	try {
		// Request account access
		await window.ethereum.request({ method: "eth_requestAccounts" });

		// Setup Ethers Provider
		provider = new ethers.providers.Web3Provider(window.ethereum);

		// --- Network Check: Force Sepolia (Chain ID: 11155111) ---
		const network = await provider.getNetwork();
		if (network.chainId !== 11155111) {
			try {
				await window.ethereum.request({
					method: 'wallet_switchEthereumChain',
					params: [{ chainId: '0xaa36a7' }], // 0xaa36a7 is 11155111 in hex
				});
				// Update provider after successful switch
				provider = new ethers.providers.Web3Provider(window.ethereum);
			} catch (switchError) {
				// Error 4902 means the chain hasn't been added to MetaMask
				if (switchError.code === 4902) {
					alert("Sepolia Network is not added to your MetaMask! Please add it in your MetaMask networks.");
				} else {
					console.error("Failed to switch network:", switchError);
					alert("You must switch to the Sepolia Network to use this App.");
				}
				return; // Stop connection process if wrong network
			}
		}

		// Continue Setup
		signer = provider.getSigner();

		const address = await signer.getAddress();
		walletAddressDisplay.textContent = `${address.substring(0, 6)}...${address.substring(38)}`;
		btnConnect.textContent = "Connected (Sepolia)";

		// Initialize Contract with Signer
		contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

	} catch (error) {
		console.error("Connection Error:", error);
		alert("Failed to connect wallet: " + error.message);
	}
});

// Issue Certificate
btnIssue.addEventListener("click", async () => {
	const id = issueInputId.value.trim();
	const name = issueInputName.value.trim();
	const course = issueInputCourse.value.trim();

	if (!contract) {
		setStatus(issueStatus, issueSpinner, issueMessage, "Please connect your wallet first!", "error");
		return;
	}

	if (!id || !name || !course) {
		setStatus(issueStatus, issueSpinner, issueMessage, "All fields are required.", "error");
		return;
	}

	try {
		setStatus(issueStatus, issueSpinner, issueMessage, "Confirming transaction in MetaMask...", "loading");

		// Call the smart contract issue function
		const tx = await contract.issueCertificate(id, name, course);

		setStatus(issueStatus, issueSpinner, issueMessage, "Transaction sent! Waiting for validation...", "loading");

		// Wait for it to be confirmed on the blockchain
		const receipt = await tx.wait();

		setStatus(issueStatus, issueSpinner, issueMessage, `Success! Certificate Issued (Tx: ${receipt.transactionHash.substring(0, 8)}...)`, "success");

		// Clear Inputs
		issueInputId.value = "";
		issueInputName.value = "";
		issueInputCourse.value = "";

	} catch (error) {
		console.error("Issue Error:", error);

		// Handle User Rejection nicely
		if (error.code === 4001 || error.message.toLowerCase().includes("user rejected")) {
			setStatus(issueStatus, issueSpinner, issueMessage, "Transaction rejected by user.", "error");
		} else {
			setStatus(issueStatus, issueSpinner, issueMessage, "Error issuing certificate. Check console.", "error");
		}
	}
});

// Verify Certificate
btnVerify.addEventListener("click", async () => {
	const idToVerify = verifyInputId.value.trim();

	// Hide previous result
	verifyResultCard.classList.add("hidden");

	if (!idToVerify) {
		setStatus(verifyStatus, verifySpinner, verifyMessage, "Please enter a Certificate ID.", "error");
		return;
	}

	try {
		setStatus(verifyStatus, verifySpinner, verifyMessage, "Querying Blockchain...", "loading");

		// We can use a read-only provider if the user hasn't clicked "Connect Wallet"
		const readProvider = provider || new ethers.providers.Web3Provider(window.ethereum);
		const readContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, readProvider);

		// Fetch data from contract view function
		const [studentName, course, issueDateUnix] = await readContract.verifyCertificate(idToVerify);

		// Validation: If no name is returned, the certificate doesn't exist
		if (studentName && studentName.length > 0) {
			setStatus(verifyStatus, verifySpinner, verifyMessage, "Certificate found!", "success");

			// Format Timestamp
			const dateObj = new Date(issueDateUnix * 1000);

			// Display results in the card
			resName.textContent = studentName;
			resCourse.textContent = course;
			resDate.textContent = dateObj.toLocaleString();

			verifyResultCard.classList.remove("hidden");
		} else {
			setStatus(verifyStatus, verifySpinner, verifyMessage, "Certificate not found or invalid ID.", "error");
		}

	} catch (error) {
		console.error("Verify Error:", error);
		setStatus(verifyStatus, verifySpinner, verifyMessage, "Oops! Could not verify. Ensure MetaMask is installed and network is connected.", "error");
	}
});
