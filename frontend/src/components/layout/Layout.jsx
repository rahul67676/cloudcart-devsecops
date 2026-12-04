import Navbar from './Navbar'
import Footer from './Footer'

function Layout({
  children,
  currentPage,
  cartCount = 0,
  onNavigate,
}) {
  return (
    <div className="layout">
      <Navbar
        currentPage={currentPage}
        cartCount={cartCount}
        onNavigate={onNavigate}
      />

      <main className="layout-main">
        {children}
      </main>

      <Footer />
    </div>
  )
}

export default Layout