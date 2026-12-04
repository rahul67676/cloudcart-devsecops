import Hero from '../components/home/Hero'
import Categories from '../components/home/Categories'
import Features from '../components/home/Features'
import StoreStats from '../components/home/StoreStats'

function HomePage({ onExplore }) {
  return (
    <div className="home-page">
      <Hero onExplore={onExplore} />

      <Categories onExplore={onExplore} />

      <StoreStats />

      <Features />
    </div>
  )
}

export default HomePage