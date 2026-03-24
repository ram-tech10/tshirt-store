import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import { StoreProvider } from './context/StoreContext'
import { CartPage } from './pages/CartPage'
import { CatalogPage } from './pages/CatalogPage'
import './store.css'

function Layout() {
  return (
    <div className="store-shell">
      <Header />
      <main className="store-main">
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/cart" element={<CartPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <Layout />
      </StoreProvider>
    </BrowserRouter>
  )
}
