# 💸 Cross-Border Payment System using Stellar Blockchain

A decentralized **Cross-Border Payment System** built on the **Stellar Testnet** that enables instant, secure, and low-cost international transfers using blockchain-based digital tokens.

---

## 🚀 Overview

Traditional cross-border payments are slow and expensive due to intermediaries like banks and currency exchanges.  
This project demonstrates how **Stellar Blockchain** can solve that by allowing direct peer-to-peer money transfers using digital assets.

We designed a **three-layered model** — Issuer, Distributor, and Users — to simulate how real financial institutions issue and distribute currency on the blockchain.

---

## 🧠 Key Concept

| Role | Function | Real-world Analogy |
|------|-----------|--------------------|
| 🏦 **Issuer** | Creates the digital asset (e.g., `USDTEST`) | Central Bank |
| 🏢 **Distributor** | Distributes tokens to users and handles remittances | Money Transfer Company (e.g., Western Union) |
| 👤 **Sender** | Holds tokens and initiates cross-border payments | Person sending money |
| 👤 **Receiver** | Accepts tokens after transfer | Person receiving money |

---

## ⚙️ Tech Stack

**Frontend:** React.js + Tailwind CSS  
**Backend:** Node.js + Express  
**Blockchain SDK:** Stellar SDK (Testnet)  
**API Tools:** Horizon API, Friendbot Faucet  
**Database:** (Optional) JSON-based / PostgreSQL (future extension)

---

## 🏗️ Architecture Flow

Issuer → Distributor → Sender → Receiver

1. **Issuer** creates a custom asset (`USDTEST`) on Stellar Testnet.  
2. **Distributor** receives the tokens from Issuer.  
3. **Sender** and **Receiver** create wallets and add *trustlines* to accept USDTEST.  
4. **Distributor** funds the Sender with USDTEST tokens.  
5. **Sender** transfers tokens to Receiver.  
6. **Receiver** balance updates instantly — verified on-chain.

---

## 🧩 Folder Structure

```
BlockChain_AP/
│
├── backend/
│   ├── server.js                # Express backend API
│   ├── quick-setup.js           # Creates Issuer & Distributor
│   ├── .env                     # Stores secret keys securely
│   ├── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── CreateAccount.js
    │   │   ├── Trustline.js
    │   │   ├── FundRecipient.js
    │   │   ├── SendPayment.js
    │   │   └── Dashboard.js     # Enhanced UI (Sender + Receiver view)
    │   └── App.js
    ├── package.json
```

---

## 🧮 Backend API Endpoints

| Endpoint | Method | Description |
|-----------|--------|-------------|
| `/create-account` | POST | Creates a new test account and funds with free XLM |
| `/add-trustline` | POST | Adds trustline to USDTEST asset |
| `/fund` | POST | Distributor funds a recipient (Sender) with tokens |
| `/send` | POST | Sends payment (Sender → Receiver) |

---

## 💻 How to Run the Project

### 1️⃣ Backend Setup
```bash
cd backend
npm install
node quick-setup.js
```
Copy generated secrets into `.env` file:
```
PORT=4000
STELLAR_NETWORK=testnet
ISSUER_SECRET=YOUR_ISSUER_SECRET
DISTRIBUTOR_SECRET=YOUR_DISTRIBUTOR_SECRET
ASSET_CODE=USDTEST
```

Start the backend:
```bash
node server.js
```

---

### 2️⃣ Frontend Setup
```bash
cd frontend
npm install
npm start
```

Frontend runs at 👉 `http://localhost:3000`

---

## 🧭 Demo Flow

1. **Create Sender & Receiver** → Each gets Public + Secret keys.  
2. **Add Trustline** → Both accounts trust the `USDTEST` asset.  
3. **Fund Sender** → Distributor gives 100 USDTEST to Sender.  
4. **Send Payment** → Sender transfers 10 USDTEST to Receiver.  
5. **View Balances** → See updated balances live on UI.  
6. **Verify On-Chain** → Open `https://horizon-testnet.stellar.org/accounts/<publicKey>` to see blockchain data.

---

## 🪙 Example Transaction Flow

| Step | From → To | Asset | Amount | Status |
|------|------------|--------|---------|--------|
| Issuer → Distributor | USDTEST | 10,000 | ✅ |
| Distributor → Sender | USDTEST | 100 | ✅ |
| Sender → Receiver | USDTEST | 10 | ✅ |

---

## 🧠 Understanding “Distributor Funding”

> The **Distributor** exists to control the circulation of tokens.  
> Users can’t print money directly — they must receive it from the Distributor,  
> ensuring total supply integrity (like real banks).

Flow:
```
Issuer (prints money) → Distributor (controls money flow) → Sender → Receiver
```

---

## 🧾 Outputs

✅ Blockchain-verified token transactions  
✅ Real-time balance updates (XLM + USDTEST)  
✅ Sender & Receiver wallets shown on screen  
✅ Fully automated token issuance and transfer

---

## 🏁 Conclusion

This project showcases how **blockchain can revolutionize international money transfer** — replacing slow, expensive bank intermediaries with **instant, transparent, low-cost payments** via Stellar.

> “Fast, Global, and Trustless — Cross-Border Payments the Modern Way.” 🌍💸
