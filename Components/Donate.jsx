import { useState } from "react";
import { ethers } from "ethers";

const ABI = import.meta.env.ABI;
const CONTRACT_ADDRESS = import.meta.env.contractAddress;

function Donate({ wallet, contract }) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const donateEther = async () => {
    if (!wallet) return alert("Please connect wallet first");

    try {
      setLoading(true);
      const tx = await contract.addEther({
        value: ethers.parseEther(amount) // send ETH
      });

      await tx.wait();
      alert("Donation successful!");
      setAmount("");
    } catch (err) {
      console.error(err);
      alert("Donation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Make a Donation</h2>
      <input
        type="number"
        placeholder="Amount in ETH"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="border border-gray-300 rounded-md px-4 py-2 w-full mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-400"
      />
      <button
        onClick={donateEther}
        disabled={loading}
        className={`w-full px-6 py-2 rounded-md text-white transition ${
          loading
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-green-500 hover:bg-green-600"
        }`}
      >
        {loading ? "Processing..." : "Donate"}
      </button>
    </div>
  );
}

export default Donate;
