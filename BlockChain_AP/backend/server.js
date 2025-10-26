require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const StellarSdk = require('stellar-sdk');
const fetch = require('node-fetch');
const fs = require('fs-extra');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// --- NETWORK SETUP ---
const NETWORK = process.env.STELLAR_NETWORK === 'public'
  ? StellarSdk.Networks.PUBLIC
  : StellarSdk.Networks.TESTNET;

const serverUrl = process.env.STELLAR_NETWORK === 'public'
  ? 'https://horizon.stellar.org'
  : 'https://horizon-testnet.stellar.org';

const server = new StellarSdk.Server(serverUrl);

// --- KEYS & ASSET ---
const ISSUER_SECRET = process.env.ISSUER_SECRET;
const DISTRIBUTOR_SECRET = process.env.DISTRIBUTOR_SECRET;

if (!ISSUER_SECRET || !DISTRIBUTOR_SECRET) {
  console.warn('ISSUER_SECRET or DISTRIBUTOR_SECRET not found in .env. Run quick-setup and fill .env.');
}

const issuerKP = ISSUER_SECRET ? StellarSdk.Keypair.fromSecret(ISSUER_SECRET) : null;
const distributorKP = DISTRIBUTOR_SECRET ? StellarSdk.Keypair.fromSecret(DISTRIBUTOR_SECRET) : null;
const ASSET_CODE = 'USDTEST';
const asset = issuerKP ? new StellarSdk.Asset(ASSET_CODE, issuerKP.publicKey()) : null;

// --- HELPER: Log Transactions ---
const TX_LOG = path.join(__dirname, 'tx-log.json');
async function logTx(obj) {
  let arr = [];
  if (await fs.pathExists(TX_LOG)) arr = await fs.readJson(TX_LOG);
  arr.push({ timestamp: new Date().toISOString(), ...obj });
  await fs.writeJson(TX_LOG, arr, { spaces: 2 });
}

// --- API ROUTES ---

// 1. Create Test Account (friendbot only for testnet)
app.post('/api/create-test-account', async (req, res) => {
  try {
    const pair = StellarSdk.Keypair.random();
    if (process.env.STELLAR_NETWORK !== 'public') {
      await fetch(`https://friendbot.stellar.org?addr=${encodeURIComponent(pair.publicKey())}`);
    } else {
      return res.status(400).json({ error: 'Public network creation not supported by friendbot.' });
    }
    res.json({ publicKey: pair.publicKey(), secret: pair.secret() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// 2. Trust Asset
app.post('/api/trust-asset', async (req, res) => {
  try {
    const { accountSecret } = req.body;
    if (!accountSecret) return res.status(400).json({ error: 'accountSecret required' });

    const kp = StellarSdk.Keypair.fromSecret(accountSecret);
    const account = await server.loadAccount(kp.publicKey());
    const fee = await server.fetchBaseFee();

    const tx = new StellarSdk.TransactionBuilder(account, { fee, networkPassphrase: NETWORK })
      .addOperation(StellarSdk.Operation.changeTrust({
        asset,
        limit: '1000000'
      }))
      .setTimeout(120)
      .build();

    tx.sign(kp);
    const txRes = await server.submitTransaction(tx);
    await logTx({ type: 'changeTrust', account: kp.publicKey(), txHash: txRes.hash });
    res.json({ success: true, tx: txRes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.response?.data || err.message });
  }
});

// 3. Fund Recipient
app.post('/api/fund-recipient', async (req, res) => {
  try {
    if (!distributorKP) return res.status(500).json({ error: 'Distributor keys not configured' });

    const { recipientPublicKey, amount } = req.body;
    const distAcc = await server.loadAccount(distributorKP.publicKey());
    const fee = await server.fetchBaseFee();

    const tx = new StellarSdk.TransactionBuilder(distAcc, { fee, networkPassphrase: NETWORK })
      .addOperation(StellarSdk.Operation.payment({
        destination: recipientPublicKey,
        asset,
        amount: amount.toString()
      }))
      .setTimeout(120)
      .build();

    tx.sign(distributorKP);
    const txRes = await server.submitTransaction(tx);
    await logTx({ type: 'fund', dest: recipientPublicKey, amount, txHash: txRes.hash });
    res.json({ success: true, tx: txRes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.response?.data || err.message });
  }
});

// 4. Send Payment
app.post('/api/send-payment', async (req, res) => {
  try {
    const { senderSecret, destinationPublicKey, assetCode = ASSET_CODE, amount } = req.body;
    if (!senderSecret || !destinationPublicKey || !amount)
      return res.status(400).json({ error: 'senderSecret, destinationPublicKey and amount required' });

    const senderKP = StellarSdk.Keypair.fromSecret(senderSecret);
    const senderAcc = await server.loadAccount(senderKP.publicKey());
    const fee = await server.fetchBaseFee();

    const paymentAsset = assetCode === 'XLM' ? StellarSdk.Asset.native() : asset;

    const tx = new StellarSdk.TransactionBuilder(senderAcc, { fee, networkPassphrase: NETWORK })
      .addOperation(StellarSdk.Operation.payment({
        destination: destinationPublicKey,
        asset: paymentAsset,
        amount: amount.toString()
      }))
      .setTimeout(120)
      .build();

    tx.sign(senderKP);
    const txRes = await server.submitTransaction(tx);
    await logTx({
      type: 'payment',
      from: senderKP.publicKey(),
      to: destinationPublicKey,
      asset: assetCode,
      amount,
      txHash: txRes.hash
    });
    res.json({ success: true, txHash: txRes.hash, tx: txRes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.response?.data || err.message });
  }
});

// 5. Check Transaction Status
app.get('/api/tx/:hash', async (req, res) => {
  try {
    const tx = await server.transactions().transaction(req.params.hash).call();
    res.json(tx);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || err });
  }
});

// Get public key from secret
app.post('/api/get-public', (req, res) => {
  try {
    const { secret } = req.body;
    if (!secret) return res.status(400).json({ error: 'Secret required' });
    const kp = StellarSdk.Keypair.fromSecret(secret);
    res.json({ publicKey: kp.publicKey() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// --- START SERVER ---
const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Backend listening on ${port}`));
