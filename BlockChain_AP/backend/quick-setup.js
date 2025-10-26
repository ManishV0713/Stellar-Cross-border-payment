const { Server, Keypair, TransactionBuilder, Operation, Asset, Networks } = require('stellar-sdk');
const fs = require('fs');
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

(async () => {
  const server = new Server('https://horizon-testnet.stellar.org');

  const issuer = Keypair.random();
  const distributor = Keypair.random();

  console.log('ISSUER PUBLIC:', issuer.publicKey());
  console.log('ISSUER SECRET (store in .env):', issuer.secret());
  console.log('DISTRIBUTOR PUBLIC:', distributor.publicKey());
  console.log('DISTRIBUTOR SECRET (store in .env):', distributor.secret());

  console.log('Funding accounts via friendbot...');
  await fetch(`https://friendbot.stellar.org?addr=${encodeURIComponent(issuer.publicKey())}`);
  await fetch(`https://friendbot.stellar.org?addr=${encodeURIComponent(distributor.publicKey())}`);
  console.log('Funded issuer and distributor.');

  const ASSET_CODE = 'USDTEST';
  const issuerAsset = new Asset(ASSET_CODE, issuer.publicKey());

  // Distributor: create trustline to issuer's asset
  const distAccount = await server.loadAccount(distributor.publicKey());
  const fee = await server.fetchBaseFee();
  let tx = new TransactionBuilder(distAccount, {
    fee,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(
      Operation.changeTrust({
        asset: issuerAsset,
        limit: '1000000',
      })
    )
    .setTimeout(120)
    .build();

  tx.sign(distributor);
  console.log('Submitting changeTrust from distributor...');
  await server.submitTransaction(tx);
  console.log('Distributor now trusts USDTEST.');

  // Issuer: send USDTEST to distributor
  const issuerAccount = await server.loadAccount(issuer.publicKey());
  tx = new TransactionBuilder(issuerAccount, { fee, networkPassphrase: Networks.TESTNET })
    .addOperation(
      Operation.payment({
        destination: distributor.publicKey(),
        asset: issuerAsset,
        amount: '10000',
      })
    )
    .setTimeout(120)
    .build();

  tx.sign(issuer);
  console.log('Issuing USDTEST to distributor...');
  const res = await server.submitTransaction(tx);
  console.log('Issued tokens. Transaction hash:', res.hash);

  const out = {
    issuer: { publicKey: issuer.publicKey(), secret: issuer.secret() },
    distributor: { publicKey: distributor.publicKey(), secret: distributor.secret() },
    assetCode: ASSET_CODE,
  };
  fs.writeFileSync('quick-setup-output.json', JSON.stringify(out, null, 2));
  console.log('Saved quick-setup-output.json - copy issuer/distributor secrets into .env');
})();
