import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import './App.css';
import ConnectWallet from "../components/ConnectWallet";
import FundOverview from "../Components/FundOverview";
import Donate from "../Components/Donate";
import ExpenseForm from "../Components/ExpenseForm";
import ExpenseList from "../Components/ExpenseList";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { CONTRACT_ADDRESS } from "../utils/config.js";
import { CONTRACT_ABI } from "../utils/contractABI.js";

function App() {
  const [wallet, setWallet] = useState(null); 
  const [signer, setSigner] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [contract, setContract] = useState(null);
  const [refreshFund, setRefreshFund] = useState(0);
  const [refreshExpenses, setRefreshExpenses] = useState(0);

  // connect wallet and setup contract
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        alert("Please install MetaMask!");
        return;
      }
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const _signer = await provider.getSigner();
      const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, _signer);
      setWallet(provider);
      setSigner(_signer);
      setContract(contractInstance);

      const adminAddress = await contractInstance.owner();
      const userAddress = await _signer.getAddress();
      setIsOwner(adminAddress.toLowerCase() === userAddress.toLowerCase());
    } catch (err) {
      console.error("Wallet connection error:", err);
    }
  };

  useEffect(() => {
    connectWallet();
  }, []);

  useEffect(() => {
    if (!contract) return;
    // Single listener setup for events
    const onEtherAdded = (from, amount) => {
      console.log(`Donation received from ${from}: ${ethers.formatEther(amount)} ETH`);
      setRefreshFund(prev => prev + 1);
    };
    const onExpenseAdded = (id, recipient, amount) => {
      console.log(`Expense added: ${id} -> ${recipient} (${ethers.formatEther(amount)} ETH)`);
      setRefreshExpenses(prev => prev + 1);
    };

    contract.on("EtherAdded", onEtherAdded);
    contract.on("ExpenseAdded", onExpenseAdded);

    return () => {
      contract.off("EtherAdded", onEtherAdded);
      contract.off("ExpenseAdded", onExpenseAdded);
    };
  }, [contract]);

  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        {/* Navbar */}
        <nav className="bg-white shadow-md p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">🌐 Transparent Fund Tracker</h1>
          <div className="space-x-4">
            <Link to="/" className="hover:text-blue-500">Home</Link>
            <Link to="/expenses" className="hover:text-blue-500">Expenses</Link>
            <Link to="/admin" className="hover:text-blue-500">Admin</Link>
          </div>
        </nav>

        <div className="max-w-5xl mx-auto p-6">
          {/* Wallet connect always visible */}
          <div className="mb-6">
            <ConnectWallet setWallet={setWallet} wallet={wallet}/>
          </div>

          {!wallet && (
            <div className="text-center text-gray-500 mt-6">
              Please connect your wallet to view and manage funds.
            </div>
          )}

          {wallet && contract && (
            <Routes>
              {/* Homepage */}
              <Route
                path="/"
                element={
                  <>
                    <FundOverview wallet={wallet} contract={contract} refreshFund={refreshFund} />
                    <div className="grid md:grid-cols-2 gap-4 mt-6">
                      <Donate wallet={wallet} contract={contract} signer={signer} isOwner={isOwner} />
                    </div>
                  </>
                }
              />

              {/* Expense List Page */}
              <Route
                path="/expenses"
                element={
                  <ExpenseList wallet={wallet} contract={contract} refreshExpenses={refreshExpenses} />
                }
              />

              {/* Admin Page */}
              <Route
                path="/admin"
                element={
                  isOwner ? (
                    <ExpenseForm wallet={wallet} contract={contract} />
                  ) : (
                    <p className="text-red-500">You are not authorized to access this page.</p>
                  )
                }
              />
            </Routes>
          )}
        </div>
      </div>
    </Router>
  );
}

export default App;
