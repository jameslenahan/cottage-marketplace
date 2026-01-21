import { Link } from 'react-router-dom';
import { Button } from '../components/ui';
import './NotFound.css';

function NotFound() {
  return (
    <div className="not-found-page page">
      <div className="container">
        <div className="not-found-content">
          <div className="not-found-illustration">
            <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="100" cy="100" r="80" fill="#F5F0E8" />
              <path
                d="M60 90C60 84.477 64.477 80 70 80H130C135.523 80 140 84.477 140 90V140C140 145.523 135.523 150 130 150H70C64.477 150 60 145.523 60 140V90Z"
                fill="#2D5016"
              />
              <rect x="70" y="90" width="60" height="8" rx="4" fill="#F5F0E8" />
              <rect x="70" y="105" width="40" height="8" rx="4" fill="#F5F0E8" />
              <rect x="70" y="120" width="50" height="8" rx="4" fill="#F5F0E8" />
              <circle cx="150" cy="60" r="25" fill="#C4704F" />
              <text x="150" y="67" textAnchor="middle" fill="white" fontSize="20" fontWeight="bold">
                ?
              </text>
              <path
                d="M45 170L55 160M155 170L145 160"
                stroke="#2D5016"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <h1>Page Not Found</h1>
          <p>
            Oops! The page you're looking for seems to have wandered off. It might have been moved,
            deleted, or never existed in the first place.
          </p>

          <div className="not-found-actions">
            <Link to="/">
              <Button variant="primary">Go Home</Button>
            </Link>
            <Link to="/discover">
              <Button variant="outline">Browse Products</Button>
            </Link>
          </div>

          <div className="not-found-suggestions">
            <h3>Popular Pages</h3>
            <ul>
              <li>
                <Link to="/discover">Discover Local Products</Link>
              </li>
              <li>
                <Link to="/register?seller=true">Become a Seller</Link>
              </li>
              <li>
                <Link to="/login">Sign In</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
