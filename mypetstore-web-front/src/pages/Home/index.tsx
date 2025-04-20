import React from 'react';
import { Link } from 'react-router-dom';
import './index.less';

const Home: React.FC = () => {
  return (
    <div className="home-container">
      {/* Quick Links */}
      <div className="quick-links">
        <Link to="/category">All Categories</Link>
        <Link to="/products/fish">Fish</Link>
        <Link to="/products/dogs">Dogs</Link>
        <Link to="/products/cats">Cats</Link>
        <Link to="/products/reptiles">Reptiles</Link>
        <Link to="/products/birds">Birds</Link>
      </div>

      {/* Welcome Message */}
      <div className="welcome-message">
        Welcome to JPetStore!
      </div>

      {/* Main Content */}
      <div className="main-container">
        {/* Left Sidebar Categories */}
        <div className="sidebar">
          <div className="category">
            <Link to="/products/fish" className="category-item">
              <img src="/images/fish_icon.gif" alt="Fish" />
              <div className="category-text">
                <h2>Fish</h2>
                <p>Saltwater, Freshwater</p>
              </div>
            </Link>
          </div>
          <div className="category">
            <Link to="/products/dogs" className="category-item">
              <img src="/images/dogs_icon.gif" alt="Dogs" />
              <div className="category-text">
                <h2>Dogs</h2>
                <p>Various Breeds</p>
              </div>
            </Link>
          </div>
          <div className="category">
            <Link to="/products/cats" className="category-item">
              <img src="/images/cats_icon.gif" alt="Cats" />
              <div className="category-text">
                <h2>Cats</h2>
                <p>Various Breeds, Exotic Breeds</p>
              </div>
            </Link>
          </div>
          <div className="category">
            <Link to="/products/reptiles" className="category-item">
              <img src="/images/reptiles_icon.gif" alt="Reptiles" />
              <div className="category-text">
                <h2>Reptiles</h2>
                <p>Lizards, Turtles, Snakes</p>
              </div>
            </Link>
          </div>
          <div className="category">
            <Link to="/products/birds" className="category-item">
              <img src="/images/birds_icon.gif" alt="Birds" />
              <div className="category-text">
                <h2>Birds</h2>
                <p>Exotic Varieties</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Right Main Image */}
        <div className="main-image">
          <img src="/images/splash.gif" alt="Welcome" useMap="#estoremap" />
          <map name="estoremap">
            <area alt="Birds" coords="72,2,280,250" href="/products/birds" shape="rect" />
            <area alt="Fish" coords="2,180,72,250" href="/products/fish" shape="rect" />
            <area alt="Dogs" coords="60,250,130,320" href="/products/dogs" shape="rect" />
            <area alt="Reptiles" coords="140,270,210,340" href="/products/reptiles" shape="rect" />
            <area alt="Cats" coords="225,240,295,310" href="/products/cats" shape="rect" />
            <area alt="Birds" coords="280,180,350,250" href="/products/birds" shape="rect" />
          </map>
        </div>
      </div>
    </div>
  );
};

export default Home;
