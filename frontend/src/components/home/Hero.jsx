import Button from '../common/Button'
import { getProductImage } from '../../utils/getProductImage'

function Hero({ onExplore }) {
  return (
    <section className="hero">
      <div className="hero-content">
        <span className="hero-label">
          THE NEXT GENERATION OF TECH
        </span>

        <h1 className="hero-title">
          Beyond Ordinary. Built for Tomorrow.
        </h1>

        <p className="hero-description">
          Discover laptops, smartphones, audio
          and accessories for work, study and play.
        </p>

        <div className="hero-actions">
          <Button onClick={() => onExplore()}>
            Explore Collection
          </Button>
        </div>

        <div className="hero-highlights">
          <span>Live inventory</span>
          <span>Easy shopping</span>
          <span>Order history</span>
        </div>
      </div>

      <div className="hero-visual" aria-hidden="true">
        <img
          className="hero-laptop"
          src={getProductImage('Laptop')}
          alt=""
        />
        <img
          className="hero-mobile"
          src={getProductImage('Mobile')}
          alt=""
        />
        <img
          className="hero-audio"
          src={getProductImage('Headphones')}
          alt=""
        />
      </div>
    </section>
  )
}

export default Hero
