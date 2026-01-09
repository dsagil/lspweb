import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CustomerServiceWidget from '../components/CustomerServiceWidget';

export default function UserLayout() {
    return (
        <div className="min-h-screen bg-dark-bg text-white font-sans selection:bg-accent selection:text-dark-bg transition-colors duration-300 flex flex-col">
            <Navbar />
            <main className="flex-grow">
                <Outlet />
            </main>
            <Footer />
            <CustomerServiceWidget />
        </div>
    );
}
