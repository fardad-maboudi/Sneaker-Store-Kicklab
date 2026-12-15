import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from '@/components/Layout';
import { AuthProvider } from '@/lib/auth-context';
import { CartProvider } from '@/lib/cart-context';
import Category from '@/pages/Category';
import Contact from '@/pages/Contact';
import Drops from '@/pages/Drops';
import Home from '@/pages/Home';
import Journal from '@/pages/Journal';
import Login from '@/pages/Login';
import Material from '@/pages/Material';
import Product from '@/pages/Product';
import Profile from '@/pages/Profile';
import RareCollections from '@/pages/RareCollections';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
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
              <Route path="*" element={<Home />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
