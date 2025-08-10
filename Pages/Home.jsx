import React from "react";
import { useOutletContext } from "react-router-dom";
import FundOverview from "../Components/FundOverview";
import Donate from "../Components/Donate";
import Lottie from "lottie-react";
import walletAnimation1 from "../src/assets/WalletAnimation.json"; 
import walletAnimation2 from "../src/assets/Share.json";

export default function Home() {
  const { wallet, contract, signer, isOwner } = useOutletContext();

  if (!wallet || !contract) {
    return  <div className="flex flex-col items-center justify-center mt-10">
    <div className="w-64 h-64">
      <Lottie animationData={walletAnimation1} loop={true} />
    </div>
    <p className="text-lg font-semibold text-gray-600 mt-4">
      Please connect your wallet to view and manage funds
    </p>
  </div>
  }

  return (
    <>
      <h1 className="text-3xl font-bold text-center mb-6">🌐 Transparent Fund Tracker</h1>
        <FundOverview wallet={wallet} contract={contract} />
      <div className="flex justify-center gap-10 mt-10">
          <div className="grid mt-6">
            <Donate wallet={wallet} contract={contract} signer={signer} isOwner={isOwner} />
          </div>
          <div>
            <Lottie animationData={walletAnimation2} loop={true} className="w-70 h-70" />
          </div>
      </div>    
    </>
  );
}
