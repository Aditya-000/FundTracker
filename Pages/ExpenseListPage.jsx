import React from "react";
import { useOutletContext } from "react-router-dom";
import ExpenseList from "../Components/ExpenseList";

export default function Expenses() {
  const { wallet, contract } = useOutletContext();

  if (!wallet || !contract) {
    return <div className="text-center text-gray-500 mt-6">Please connect your wallet</div>;
  }

  return (
    <>
      <h2 className="text-2xl font-bold mb-4">All Expenses</h2>
      <ExpenseList wallet={wallet} contract={contract} />
    </>
  );
}

