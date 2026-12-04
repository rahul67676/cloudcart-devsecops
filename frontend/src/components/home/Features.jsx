const features = [
  {
    id: 'quality-products',
    icon: '📦',
    title: 'Quality Products',
    description:
      'Explore electronics and everyday accessories.',
  },
  {
    id: 'easy-shopping',
    icon: '🛒',
    title: 'Easy Shopping',
    description:
      'Browse products and manage your shopping cart.',
  },
  {
    id: 'order-management',
    icon: '📋',
    title: 'Order Management',
    description:
      'Place orders and view your order history.',
  },
]

function Features() {
  return (
    <section
      className="home-features"
      aria-labelledby="features-heading"
    >
      <div className="home-section-heading">
        <h2 id="features-heading">
          Why CloudCart?
        </h2>

        <p>
          A simple and convenient shopping experience.
        </p>
      </div>

      <div className="feature-grid">
        {features.map((feature) => (
          <article
            key={feature.id}
            className="feature-card"
          >
            <span
              className="feature-icon"
              aria-hidden="true"
            >
              {feature.icon}
            </span>

            <h3 className="feature-title">
              {feature.title}
            </h3>

            <p className="feature-description">
              {feature.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Features