import React from 'react';
import { Layout } from 'antd';
import './index.less';

const { Footer: AntFooter } = Layout;

const Footer: React.FC = () => {
  return (
    <AntFooter className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>关于我们</h3>
          <p>MyPetStore是一个专业的宠物用品商城，致力于为您的爱宠提供最优质的产品和服务。</p>
        </div>
        <div className="footer-section">
          <h3>联系方式</h3>
          <p>电话：123-456-7890</p>
          <p>邮箱：contact@mypetstore.com</p>
          <p>地址：北京市朝阳区xxx街道xxx号</p>
        </div>
        <div className="footer-section">
          <h3>快速链接</h3>
          <ul>
            <li><a href="/">首页</a></li>
            <li><a href="/products">商品</a></li>
            <li><a href="/cart">购物车</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2024 MyPetStore. All rights reserved.</p>
      </div>
    </AntFooter>
  );
};

export default Footer; 