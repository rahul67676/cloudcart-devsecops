const categories = [
  {
    id: 'laptops',
    name: 'Laptops',
    icon: '💻',
    description: 'Computing essentials',
  },
  {
    id: 'mobiles',
    name: 'Mobiles',
    icon: '📱',
    description: 'Stay connected',
  },
  {
    id: 'headphones',
    name: 'Headphones',
    icon: '🎧',
    description: 'Enjoy your audio',
  },
  {
    id: 'accessories',
    name: 'Accessories',
    icon: '⌨️',
    description: 'Upgrade your setup',
  },
]

function Categories({ onExplore }) {
  return (
    <section
      className="home-categories"
      aria-labelledby="categories-heading"
    >
      <div className="home-section-heading">
        <h2 id="categories-heading">
          Shop by Category
        </h2>

        <p>
          Explore our range of electronics
          and accessories.
        </p>
      </div>

      <div className="category-grid">
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className="category-card"
            onClick={onExplore}
          >
            <span
              className="category-icon"
              aria-hidden="true"
            >
              {category.icon}
            </span>

            <span className="category-name">
              {category.name}
            </span>

            <span className="category-description">
              {category.description}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

export default Categories