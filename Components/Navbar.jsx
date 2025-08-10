// src/Components/Navbar.jsx
import { Link } from 'react-router-dom';
import ConnectWallet from '../components/ConnectWallet.jsx';

export default function Navbar({ walletAddress, onLogout, onConnect }) {
  return (
    <nav className="bg-teal-700 text-white p-4 flex justify-between items-center shadow-lg">
      <div className="flex space-x-4">
        <Link to="/" className="hover:text-amber-300">Home</Link>
        <Link to="/admin" className="hover:text-amber-300">Admin Panel</Link>
        <Link to="/expenses" className="hover:text-amber-300">Expense List</Link>
      </div>
      <ConnectWallet walletAddress={walletAddress} onLogout={onLogout} onConnect={onConnect} />
    </nav>
  );
}
