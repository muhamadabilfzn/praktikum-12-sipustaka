import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { AuthProvider, ProtectedRoute } from './auth'
import { AuthForm, Heading, Shell } from './ui'
import { BookDetail, BookForm, Books, LoanDetail, Loans } from './pages'
import './style.css'

function App() {
  return <BrowserRouter><AuthProvider>
    <Shell brand="SiPustaka" links={[
      { to: '/', label: 'Katalog' },
      { to: '/peminjaman', label: 'Peminjaman saya', privatePage: true },
    ]}>
      <Routes>
        <Route path="/" element={<Books />} />
        <Route path="/login" element={<AuthForm key="login" />} />
        <Route path="/register" element={<AuthForm key="register" register />} />
        <Route path="/buku/:id" element={<BookDetail />} />
        <Route path="/buku/tambah" element={<ProtectedRoute><BookForm /></ProtectedRoute>} />
        <Route path="/buku/:id/ubah" element={<ProtectedRoute><BookForm /></ProtectedRoute>} />
        <Route path="/peminjaman" element={<ProtectedRoute><Loans /></ProtectedRoute>} />
        <Route path="/peminjaman/:id" element={<ProtectedRoute><LoanDetail /></ProtectedRoute>} />
        <Route path="*" element={<><Heading title="Halaman tidak ditemukan" /><Link to="/">Kembali ke katalog</Link></>} />
      </Routes>
    </Shell>
  </AuthProvider></BrowserRouter>
}

createRoot(document.getElementById('root')).render(<App />)
