import React, { useState } from "react";

export default function SendPayment() {
  const [senderSecret, setSenderSecret] = useState("");
  const [dest, setDest] = useState("");
  const [amt, setAmt] = useState("10");
  const [tx, setTx] = useState(null);
  const [loading, setLoading] = useState(false);
  const [balances, setBalances] = useState({ sender: null, receiver: null });

  const fetchBalances = async () => {
    setLoading(true);
    try {
      // Fetch sender balance
      if (senderSecret) {
        const senderPublic = await fetch("http://localhost:4000/api/get-public", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ secret: senderSecret }),
        }).then((res) => res.json());
        const senderAcc = await fetch(`https://horizon-testnet.stellar.org/accounts/${senderPublic.publicKey}`);
        const senderData = await senderAcc.json();
        setBalances((prev) => ({ ...prev, sender: senderData.balances }));
      }

      // Fetch receiver balance
      if (dest) {
        const receiverAcc = await fetch(`https://horizon-testnet.stellar.org/accounts/${dest}`);
        const receiverData = await receiverAcc.json();
        setBalances((prev) => ({ ...prev, receiver: receiverData.balances }));
      }
    } catch (err) {
      alert("Error fetching balances: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const sendPayment = async () => {
    if (!senderSecret || !dest || !amt)
      return alert("Enter sender secret, destination, and amount");
    setLoading(true);
    try {
      const r = await fetch("http://localhost:4000/api/send-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderSecret, destinationPublicKey: dest, amount: amt, assetCode: "USDTEST" }),
      });
      const j = await r.json();
      if (j.success) {
        setTx(j);
        fetchBalances(); // Update balances after payment
      } else {
        alert("Payment failed: " + JSON.stringify(j));
      }
    } catch (err) {
      alert("Error sending payment: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>Send Payment (USDTEST)</h3>
      <input placeholder="Sender Secret" value={senderSecret} onChange={(e) => setSenderSecret(e.target.value)} />
      <input placeholder="Destination Public Key" value={dest} onChange={(e) => setDest(e.target.value)} />
      <input placeholder="Amount" value={amt} onChange={(e) => setAmt(e.target.value)} />

      <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
        <button onClick={sendPayment} disabled={loading}>
          Send {loading && <span className="loading"></span>}
        </button>
        <button onClick={fetchBalances} disabled={loading}>
          Check Balances {loading && <span className="loading"></span>}
        </button>
      </div>

      {tx && (
        <div className="result" style={{ marginTop: "10px" }}>
          <div>Payment Sent ✅</div>
          <div>
            View on Horizon:{" "}
            <a
              target="_blank"
              rel="noreferrer"
              href={`https://stellar.expert/explorer/testnet/tx/${tx.txHash || tx.tx?.hash}`}
              style={{ color: "#6200ea", marginLeft: "5px" }}
            >
              Open Tx
            </a>
            &nbsp;|&nbsp;
            <a
              target="_blank"
              rel="noreferrer"
              href={`https://horizon-testnet.stellar.org/transactions/${tx.txHash || tx.tx?.hash}`}
              style={{ color: "#6200ea" }}
            >
              Horizon
            </a>
          </div>
        </div>
      )}

      {balances.sender && (
        <div className="result" style={{ marginTop: "10px" }}>
          <strong>Sender Balances:</strong>
          <ul>
            {balances.sender.map((b, i) => (
              <li key={i}>
                {b.asset_type === "native" ? "XLM" : b.asset_code}: {b.balance}
              </li>
            ))}
          </ul>
        </div>
      )}
      {balances.receiver && (
        <div className="result" style={{ marginTop: "10px" }}>
          <strong>Receiver Balances:</strong>
          <ul>
            {balances.receiver.map((b, i) => (
              <li key={i}>
                {b.asset_type === "native" ? "XLM" : b.asset_code}: {b.balance}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
