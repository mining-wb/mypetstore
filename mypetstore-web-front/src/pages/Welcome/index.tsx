import React from 'react';
import { Link } from 'react-router-dom';
import './index.less';

const Welcome: React.FC = () => {
  return (
    <div className="welcome-container">
      <div className="welcome-content">
        <h2>Welcome to JPetStore 6</h2>
        <Link to="/home" className="enter-store-link">Enter the Store</Link>
        <p className="copyright">Copyright Central South University</p>
      </div>
    </div>
  );
};

export default Welcome; 