import React from "react";
import { useOutletContext } from "react-router-dom";
import ExpenseForm from "../Components/ExpenseForm";

export default function Admin() {
  const { wallet, contract, isOwner } = useOutletContext();

  if (!wallet || !contract) {
    return <div className="text-center text-gray-500 mt-6">Please connect your wallet</div>;
  }

  if (!isOwner) {
    return <div className="text-center text-red-500 mt-6">Access denied. Admin only.</div>;
  }

  return (
    <>
      <h2 className="text-2xl font-bold mb-4">Admin Panel</h2>
      <ExpenseForm wallet={wallet} contract={contract} />
    </>
  );
}

