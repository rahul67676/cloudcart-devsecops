import config from '../../config/env'
import Button from '../common/Button'

function Hero({ onExplore }) {
  return (
    <section className="hero">
      <div className="hero-content">
        <span className="hero-label">
          Welcome to {config.appName}
        </span>

        <h1 className="hero-title">
          Shop smarter. Live better.
        </h1>

        <p className="hero-description">
          Discover quality electronics and everyday
          essentials, all in one place.
        </p>

        <div className="hero-actions">
          <Button onClick={onExplore}>
            Explore Products
          </Button>
        </div>

        <div className="hero-highlights">
          <span>Electronics</span>
          <span>Easy Shopping</span>
          <span>Order Management</span>
        </div>
      </div>

      <div className="hero-visual" aria-hidden="true">
        <div className="hero-illustration">
          <svg
            viewBox="0 0 160 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="30"
              y="50"
              width="100"
              height="90"
              rx="12"
              fill="#ddd6fe"
            />

            <path
              d="M55 60V45a25 25 0 0 1 50 0v15"
              stroke="white"
              strokeWidth="7"
              strokeLinecap="round"
            />

            <path
              d="M60 95l15 15 30-30"
              stroke="#7c3aed"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </section>
  )
}

export default Hero