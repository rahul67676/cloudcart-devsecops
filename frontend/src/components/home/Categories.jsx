import { getProductImage } from '../../utils/getProductImage'

const categories = [
  { name: 'Laptop', label: 'Laptops', description: 'Work and study' },
  { name: 'Mobile', label: 'Mobiles', description: 'Stay connected' },
  { name: 'Headphones', label: 'Audio', description: 'Enjoy your music' },
  { name: 'Keyboard', label: 'Accessories', description: 'Upgrade your setup' },
]

function Categories({ onExplore }) {
  return (
    <section className="home-categories">
      <div className="home-section-heading">
        <h2>Find Your Next Upgrade</h2>
        <p>Explore technology by collection.</p>
      </div>

      <div className="category-grid">
        {categories.map(category => (
          <button
            key={category.name}
            type="button"
            className="category-card"
            onClick={() => onExplore(category.name)}
          >
            <img
              className="category-image"
              src={getProductImage(category.name)}
              alt=""
            />
            <span className="category-name">{category.label}</span>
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
