import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { Outlet, Link, useNavigate } from "react-router-dom";
import { CONTRACT_ADDRESS } from "../utils/config.js";
import { CONTRACT_ABI } from "../utils/contractABI.js";

export default function Layout() {
  const [wallet, setWallet] = useState(null);
  const [signer, setSigner] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [contract, setContract] = useState(null);
  const navigate = useNavigate();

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

  const logoutWallet = () => {
    setWallet(null);
    setSigner(null);
    setContract(null);
    setIsOwner(false);
    navigate("/");
  };

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.request({ method: "eth_accounts" }).then(accounts => {
        if (accounts.length > 0) {
          connectWallet();
        }
      });
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <header className="bg-gradient-to-r from-indigo-500 to-purple-600 shadow-md">
        <div className="max-w-6xl mx-auto flex justify-between items-center p-4">
        <Link to="/" className="text-2xl font-bold text-white hover:text-gray-200 transition ">Fund Tracker</Link>
        <nav className=" space-x-4">
          <Link to="/" className="text-white hover:text-gray-200 transition">Home</Link>
          <Link to="/expenses"  className="text-white hover:text-gray-200 transition ">Expense</Link>
          {isOwner && <Link to="/admin" className="text-white hover:text-gray-200 transition">Admin</Link>}
          {wallet ? (
            <button onClick={logoutWallet} className="bg-red-500 px-4 py-2 rounded hover:bg-red-600">
              Logout
            </button>
          ) : (
            <button onClick={connectWallet} className="bg-green-500 px-4 py-2 rounded hover:bg-green-600">
              Connect Wallet
            </button>
          )}
        </nav>
        </div>
      </header>

      <main className="flex-grow max-w-6xl mx-auto w-full p-6">
        <Outlet context={{ wallet, signer, isOwner, contract }} />
      </main>

      <footer className="bg-gray-200 text-center py-4 text-sm">
        © {new Date().getFullYear()} Transparent Fund Tracker. All rights reserved.
      </footer>
    </div>
  );
}
