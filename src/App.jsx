import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import Layout from '@/components/Layout';
import ScrollToTop from '@/components/ScrollToTop';
import { AdminAuthProvider } from '@/lib/admin-auth-context';
import { AuthProvider } from '@/lib/auth-context';
import { CartProvider } from '@/lib/cart-context';
import { StoreProvider } from '@/lib/store-context';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminLogin from '@/pages/admin/AdminLogin';
import Category from '@/pages/Category';
import Cart from '@/pages/Cart';
import Contact from '@/pages/Contact';
import Drops from '@/pages/Drops';
import Home from '@/pages/Home';
import Journal from '@/pages/Journal';
import Login from '@/pages/Login';
import Material from '@/pages/Material';
import Order from '@/pages/Order';
import Payment from '@/pages/Payment';
import PaymentResult from '@/pages/PaymentResult';
import Product from '@/pages/Product';
import Profile from '@/pages/Profile';
import RareCollections from '@/pages/RareCollections';

export default function App() {
  return (
    <AdminAuthProvider>
      <StoreProvider>
        <AuthProvider>
          <CartProvider>
            <BrowserRouter basename={import.meta.env.BASE_URL}>
              <ScrollToTop />
              <Routes>
                <Route
                  path="/admin/login"
                  element={
                    <AdminLayout>
                      <AdminLogin />
                    </AdminLayout>
                  }
                />
                <Route
                  path="/admin/*"
                  element={
                    <AdminLayout>
                      <AdminDashboard />
                    </AdminLayout>
                  }
                />
                <Route
                  path="/*"
                  element={
                    <Layout>
                      <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/category" element={<Category />} />
                        <Route path="/categories" element={<Category />} />
                        <Route path="/drops" element={<Drops />} />
                        <Route path="/drop" element={<Drops />} />
                        <Route path="/product" element={<Product />} />
                        <Route path="/product/:id" element={<Product />} />
                        <Route path="/rare-collections" element={<RareCollections />} />
                        <Route path="/vault" element={<RareCollections />} />
                        <Route path="/material" element={<Material />} />
                        <Route path="/materials" element={<Material />} />
                        <Route path="/journal" element={<Journal />} />
                        <Route path="/journal/:slug" element={<Journal />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route path="/about" element={<Contact />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/cart" element={<Cart />} />
                        <Route path="/order" element={<Order />} />
                        <Route path="/checkout" element={<Order />} />
                        <Route path="/payment" element={<Payment />} />
                        <Route path="/payment/:orderId" element={<Payment />} />
                        <Route path="/payment/result" element={<PaymentResult />} />
                        <Route path="/payment-result" element={<PaymentResult />} />
                        <Route path="*" element={<Home />} />
                      </Routes>
                    </Layout>
                  }
                />
              </Routes>
            </BrowserRouter>
          </CartProvider>
        </AuthProvider>
      </StoreProvider>
    </AdminAuthProvider>
  );
}
