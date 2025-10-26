import React, { useState } from "react";

export default function FundRecipient() {
  const [pub, setPub] = useState("");
  const [amt, setAmt] = useState("100");
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);

  const fundRecipient = async () => {
    if (!pub || !amt) return alert("Enter recipient public key and amount");
    setLoading(true);
    try {
      const r = await fetch("http://localhost:4000/api/fund-recipient", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientPublicKey: pub, amount: amt })
      });
      const j = await r.json();
      setRes(j);
    } catch (err) {
      alert("Error funding recipient: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>Distributor Fund Recipient (USDTEST)</h3>
      <input
        placeholder="Recipient Public Key"
        value={pub}
        onChange={(e) => setPub(e.target.value)}
      />
      <input
        placeholder="Amount"
        value={amt}
        onChange={(e) => setAmt(e.target.value)}
      />
      <button onClick={fundRecipient} disabled={loading}>
        Fund {loading && <span className="loading"></span>}
      </button>

      {res && (
        <div className="result">
          <div>Funded ✅</div>
          <a
            href={`data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(res, null, 2))}`}
            target="_blank"
            rel="noreferrer"
            style={{ color: "#6200ea", textDecoration: "underline" }}
          >
            View JSON Output
          </a>
        </div>
      )}
    </div>
  );
}
