import Navbar from './Navbar'
import Footer from './Footer'

function Layout({
  children,
  currentPage,
  cartCount = 0,
  onNavigate,
  onSearch,
}) {
  return (
    <div className="layout">
      <Navbar
        currentPage={currentPage}
        cartCount={cartCount}
        onNavigate={onNavigate}
        onSearch={onSearch}
      />

      <main className="layout-main">
        {children}
      </main>

      <Footer />
    </div>
  )
}

export default Layout