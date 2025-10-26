import React, { useState } from "react";

export default function CreateAccount() {
  const [sender, setSender] = useState(null);
  const [receiver, setReceiver] = useState(null);
  const [loading, setLoading] = useState(false);

  const createAccount = async (type) => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/api/create-test-account", { method: "POST" });
      const data = await res.json();
      if (type === "sender") setSender(data);
      else setReceiver(data);
    } catch (err) {
      alert("Error creating account: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>Create Test Accounts</h3>

      <button onClick={() => createAccount("sender")} disabled={loading}>
        Create Sender Account {loading && <span className="loading"></span>}
      </button>
      {sender && (
        <div className="result">
          <div><strong>Sender Public:</strong> {sender.publicKey}</div>
          <div><strong>Sender Secret:</strong> {sender.secret}</div>
        </div>
      )}

      <button onClick={() => createAccount("receiver")} disabled={loading} style={{ marginTop: "10px" , marginLeft: "20px" }}>
        Create Receiver Account {loading && <span className="loading"></span>}
      </button>
      {receiver && (
        <div className="result">
          <div><strong>Receiver Public:</strong> {receiver.publicKey}</div>
          <div><strong>Receiver Secret:</strong> {receiver.secret}</div>
        </div>
      )}
    </div>
  );
}
