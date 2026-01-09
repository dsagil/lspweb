import { Routes, Route } from 'react-router-dom';
import UserLayout from './layouts/UserLayout';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/Login';

// User Pages
import Hero from './components/Hero';
import Shop from './pages/Shop';
import About from './pages/About';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Profile from './pages/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import ProductList from './pages/admin/ProductList';
import OrderList from './pages/admin/OrderList';
import CustomerList from './pages/admin/CustomerList';
import EmployeeList from './pages/admin/EmployeeList';
import Settings from './pages/admin/Settings';
import Reports from './pages/admin/Reports';

function App() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={<Login />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<ProductList />} />
        <Route path="orders" element={<OrderList />} />
        <Route path="customers" element={<CustomerList />} />
        <Route path="employees" element={<EmployeeList />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* User Routes */}
      <Route path="/" element={<UserLayout />}>
        <Route index element={
          <>
            <Hero />
            {/* Featured Section (simplified for now) */}
            <section className="py-20 px-6 container mx-auto text-center">
              <h2 className="text-3xl font-bold mb-4">Latest Arrivals</h2>
              <div className="flex justify-center mt-8">
                <a href="/shop" className="text-accent hover:underline">View All Products</a>
              </div>
            </section>
          </>
        } />
        <Route path="shop" element={<Shop />} />
        <Route path="about" element={<About />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="product/:id" element={<ProductDetail />} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
  );
}

export default App;
