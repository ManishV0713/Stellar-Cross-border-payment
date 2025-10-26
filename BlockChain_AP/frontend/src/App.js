import React, { useState } from "react";
import CreateAccount from "./components/CreateAccount";
import Trustline from "./components/Trustline";
import FundRecipient from "./components/FundRecipient";
import SendPayment from "./components/SendPayment";
import "./App.css";

function App() {
  const [sender, setSender] = useState(null);
  const [receiver, setReceiver] = useState(null);

  return (
    <div className="container">
      <h1>Stellar Cross-Border Payment</h1>
      <p>Backend: http://localhost:4000</p>

      <CreateAccount setSender={setSender} setReceiver={setReceiver} />
      <Trustline />
      <FundRecipient />
      <SendPayment />
    </div>
  );
}

export default App;
