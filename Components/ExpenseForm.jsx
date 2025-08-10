import { useState ,useEffect } from 'react';
import { ethers } from 'ethers';
import { uploadFileToPinata } from '../utils/uploadToPinata';

//import ABI from '../abi/ExpenseContract.json'; // your compiled ABI

const CONTRACT_ADDRESS = import.meta.env.contractAddress;
const ABI = import.meta.env.ABI;
const PINATA_API_Key = import.meta.env.PINATA_API_Key;
const PINATA_API_Secret = import.meta.env.PINATA_API_Secret;

export default function ExpenseForm({ wallet , contract }) {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [txStatus, setTxStatus] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  

  //checking admin
  useEffect(() => {
    async function checkAdmin(){
         const signer = await wallet.getSigner();
         const owner = await contract.owner();
         const userAddr = await signer.getAddress();
         setIsAdmin(owner.toLowerCase() == userAddr.toLowerCase());
    }
    if (wallet && contract) {
      checkAdmin();
    }
  },[wallet]);



  const handleSubmit = async (e) => {
    e.preventDefault();

    if(!recipient || !amount || !description || !file) {
        alert("Please fill all fields and upload a valid file (if any).");
        return;
    }

    setLoading(true);

    try {
      setTxStatus("Uploading Bill to IPFS.....");

      let billHash = '';
      if(file){
        billHash = await uploadFileToPinata(file);
        console.log("File uploaded . Hash",billHash)
      }

      setTxStatus("Submitting transaction...");

      const ethAmount = ethers.parseEther(amount);
      const time = Math.floor(Date.now() / 1000); 
      const tx = await contract.addExpense(recipient, ethAmount, description, time, billHash);
      setTxStatus('Transaction sent... Waiting for confirmation...');
      await tx.wait();
      setTxStatus('✅ Expense added successfully!');
        setRecipient('');
        setAmount('');
        setDescription('');
        setFile(null);
     } catch (err) {
      console.error(err);
      setTxStatus('❌ Error submitting expense');
    } finally {
      setLoading(false);
    }
  };

  if(!isAdmin) return null;

  return (
    <form onSubmit={handleSubmit}>
      <div className="bg-white rounded-lg shadow-md p-6  gap-4 flex-col">
      <div className="mb-4 flex-col">
        <div className='mb-2'> <label  className="border border-gray-300 rounded-md px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-indigo-400">Recipient Address:</label></div>
        <div> <input type="text" value={recipient} onChange={(e) => setRecipient(e.target.value)} className="w-full p-2 border rounded " required /></div>
      </div>

      <div className="mb-4 flex-col">
        <div className='mb-2'><label  className="border border-gray-300 rounded-md px-4 py-2 w-full mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-400">Amount (in ETH):</label></div>
        <div><input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full p-2 border rounded" required /></div>
      </div>

      <div className="mb-4">
        <div className='mb-2'><label  className="border border-gray-300 rounded-md px-4 py-2 w-full mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-400">Description:</label></div>
        <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-2 border rounded" required />
      </div>

      <div className="mb-4">
        <div className='mb-2'> <label  className="border border-gray-300 rounded-md px-4 py-2 w-full mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-400">Upload Bill (PDF or Image):</label></div>
        <input type="file" onChange={(e) => setFile(e.target.files[0])} className="w-full p-2 border rounded" />
      </div>
     

      <button type="submit" 
       className={`w-full px-6 py-2 rounded-md text-white transition ${
        loading
          ? "bg-gray-400 cursor-not-allowed"
          : "bg-blue-500 hover:bg-blue-600"
      }`}
      >
          {loading ? "Processing..." : "Add Expense"}
      </button>
      
      {txStatus && <p className="mt-4 text-sm text-gray-700">{txStatus}</p>}

      </div>
      
    </form>
  );
}
