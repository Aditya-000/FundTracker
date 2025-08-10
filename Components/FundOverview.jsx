import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
const ABI = import.meta.env.ABI;
const CONTRACT_ADDRESS = import.meta.env.contractAddress;

function FundOverview({ wallet,refreshFund,contract }) {
  const [totalReceived, setTotalReceived] = useState(null);

  const fetchTotalReceived = async () => {
    if (!wallet) return;

    const contractInstance = contract || new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);

    try {
      const total = await contractInstance.totalBalance();
      setTotalReceived(ethers.formatEther(total));
    } catch (err) {
      console.error('Error fetching total received:', err);
    }
  };

  useEffect(() => {
    if(wallet && contract)
    fetchTotalReceived();
  }, [wallet,refreshFund]);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 text-center">
      <h2 className="text-3xl font-semibold text-indigo-600">Total Fund Collected~</h2>
      <div className="text-3xl font-bold text-green-600 mt-4">
        +{totalReceived}  ETH
      </div>
    </div>
  );
}


export default FundOverview;
