import React, { useState } from "react";

export default function Trustline() {
  const [senderSecret, setSenderSecret] = useState("");
  const [receiverSecret, setReceiverSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ sender: "", receiver: "" });

  const addTrustline = async () => {
    if (!senderSecret || !receiverSecret) return alert("Enter both secrets");
    setLoading(true);
    setStatus({ sender: "", receiver: "" });

    try {
      // Sender trustline
      const res1 = await fetch("http://localhost:4000/api/trust-asset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountSecret: senderSecret }),
      });
      const j1 = await res1.json();
      setStatus((prev) => ({ ...prev, sender: j1.success ? "Granted ✅" : "Failed ❌" }));

      // Receiver trustline
      const res2 = await fetch("http://localhost:4000/api/trust-asset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountSecret: receiverSecret }),
      });
      const j2 = await res2.json();
      setStatus((prev) => ({ ...prev, receiver: j2.success ? "Granted ✅" : "Failed ❌" }));
    } catch (err) {
      alert("Error adding trustline: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>Add Trustline (USDTEST)</h3>
      <input
        placeholder="Sender Secret"
        value={senderSecret}
        onChange={(e) => setSenderSecret(e.target.value)}
      />
      <input
        placeholder="Receiver Secret"
        value={receiverSecret}
        onChange={(e) => setReceiverSecret(e.target.value)}
      />
      <button onClick={addTrustline} disabled={loading}>
        Add Trustline {loading && <span className="loading"></span>}
      </button>

      {status.sender && <div>Sender: {status.sender}</div>}
      {status.receiver && <div>Receiver: {status.receiver}</div>}
    </div>
  );
}
