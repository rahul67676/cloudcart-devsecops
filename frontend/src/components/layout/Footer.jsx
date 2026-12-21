import config from '../../config/env'

function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-brand">
            <h2>{config.appName}</h2>

            <p>
              Your destination for electronics and everyday technology.
            </p>
          </div>

          <div className="footer-technologies">
            <h3>About CloudCart</h3>

            <p>React · Node.js · PostgreSQL</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {currentYear} {config.appName}.
            All rights reserved.
          </p>

          <p>DevSecOps Portfolio Project</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer