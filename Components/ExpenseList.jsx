import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { useOutletContext } from "react-router-dom";



const ABI = import.meta.env.ABI;
const CONTRACT_ADDRESS = import.meta.env.contractAddress;

export default function ExpenseList({ refreshExpenses}) {
  const { wallet, contract } = useOutletContext();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchExpenses = async () => {
    if(!wallet) return;
    setLoading(true);

   
    try {
        const totalExpenses = await contract.getTotalExpenses();
        const expenseList = [];
  
        for (let i = 0; i < totalExpenses; i++) {
          const [recipient, amount, description, timestamp, billHash] = await contract.getExpense(i);
  
          expenseList.push({
            id: i,
            recipient,
            amount: ethers.formatEther(amount),
            description,
            timestamp: new Date(Number(timestamp) * 1000).toLocaleString(),
            billHash
          });
        }
  
        setExpenses(expenseList);
      } catch (err) {
        console.error('Error fetching expenses:', err);
      }

    setLoading(false);
    };
  
    useEffect(() => {
      if(wallet && contract) {
        fetchExpenses();
      }  
    }, [wallet,refreshExpenses]);


    if(!wallet){
        return <p className='text-red-500'>Please Connect your wallet</p>
    }

    if (!expenses || expenses.length === 0) {
      return <p className="text-center text-gray-500">No expenses recorded yet.</p>;
    }

    const categoryColors = {
      Food: 'bg-green-200 text-green-800',
      Travel: 'bg-blue-200 text-blue-800',
      Utilities: 'bg-purple-200 text-purple-800',
      Shopping: 'bg-pink-200 text-pink-800',
      Other: 'bg-gray-200 text-gray-800',
    };

  

    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4 text-teal-700">All Expenses</h2>

      {loading ? (
        <p className="text-gray-500">Loading expenses...</p>
      ) : (
        <>
          {/* Desktop Table */}
          <table className="hidden sm:table w-full border-collapse border border-gray-300 shadow-sm">
            <thead className="bg-teal-700 text-white">
              <tr>
                <th className="border border-gray-300 px-4 py-2">Recipient</th>
                <th className="border border-gray-300 px-4 py-2">Amount (ETH)</th>
                <th className="border border-gray-300 px-4 py-2">Description</th>
                <th className="border border-gray-300 px-4 py-2">Timestamp</th>
                <th className="border border-gray-300 px-4 py-2">Bill</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-gray-50 transition">
                  <td className="border border-gray-300 px-4 py-2">{exp.recipient}</td>
                  <td className="border border-gray-300 px-4 py-2 font-semibold text-teal-700">
                    {Number(exp.amount).toFixed(4)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded-full text-sm font-medium ${
                        categoryColors[exp.description] || categoryColors.Other
                      }`}
                    >
                      {exp.description}
                    </span>
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-gray-600">
                    {(exp.timestamp)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {exp.billHash ? (
                      <a
                        href={`https://gateway.pinata.cloud/ipfs/${exp.billHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline hover:text-blue-800"
                      >
                        View Bill
                      </a>
                    ) : (
                      <span className="text-gray-400">No Bill</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Mobile Cards */}
          <div className="sm:hidden space-y-4">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="bg-white border rounded-lg shadow p-4 hover:shadow-md transition"
              >
                <p className="text-sm text-gray-500">{exp.recipient}</p>
                <p className="text-lg font-semibold text-teal-700">
                  {Number(exp.amount).toFixed(4)} ETH
                </p>
                <span
                  className={`inline-block px-2 py-1 rounded-full text-sm font-medium mt-1 ${
                    categoryColors[exp.description] || categoryColors.Other
                  }`}
                >
                  {exp.description}
                </span>
                <p className="text-gray-500 text-sm mt-2">{(exp.timestamp)}</p>
                {exp.billHash ? (
                  <a
                    href={`https://gateway.pinata.cloud/ipfs/${exp.billHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-blue-600 underline mt-2"
                  >
                    View Bill
                  </a>
                ) : (
                  <span className="block text-gray-400 mt-2">No Bill</span>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
    }

