import React, { useEffect, useState } from 'react';
import { Typography } from 'antd';
import { catalogApi } from '../../services/api';
import { Category } from '../../types';
import './index.less';

const { Title } = Typography;

const Home: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await catalogApi.getCategories();
        setCategories(response.data);
      } catch (error) {
        console.error('获取分类失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="home-container">
      <div id="Welcome">
        <div id="WelcomeContent">
          <Title level={2}>Welcome to MyPetStore</Title>
        </div>
      </div>

      <div id="Main">
        <div id="Sidebar">
          <div id="SidebarContent">
            {categories.map((category) => (
              <div key={category.id} className="category-item">
                <a href={`/products?category=${category.id}`}>
                  <img src={`/images/${category.id.toLowerCase()}_icon.gif`} alt={category.name} />
                </a>
                <br />
                {category.description}
              </div>
            ))}
          </div>
        </div>

        <div id="MainImage">
          <div id="MainImageContent">
            <img
              height="355"
              src="/images/splash.gif"
              alt="Pet Store"
              useMap="#estoremap"
              width="350"
            />
            <map name="estoremap">
              {categories.map((category) => (
                <area
                  key={category.id}
                  alt={category.name}
                  coords={getCategoryCoords(category.id)}
                  href={`/products?category=${category.id}`}
                  shape="RECT"
                  data-category={category.id}
                />
              ))}
            </map>
          </div>
        </div>

        <div id="Separator">&nbsp;</div>
      </div>
    </div>
  );
};

// 根据分类ID返回对应的坐标
const getCategoryCoords = (categoryId: string): string => {
  const coordsMap: Record<string, string> = {
    BIRDS: '72,2,280,250',
    FISH: '2,180,72,250',
    DOGS: '60,250,130,320',
    REPTILES: '140,270,210,340',
    CATS: '225,240,295,310',
  };
  return coordsMap[categoryId] || '0,0,0,0';
};

export default Home; 