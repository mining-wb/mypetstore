import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Category } from '../../types/product';
import { catalogApi } from '../../services/api';
import { Spin, message, Empty, Button, Card, Row, Col } from 'antd';
import { HomeOutlined } from '@ant-design/icons';
import ImageWithFallback from '../../components/ImageWithFallback';
import './index.less';

const CategoryList: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await catalogApi.getCategories();
        
        // 确保数据是数组格式
        const categoryData = Array.isArray(response.data) ? response.data : [];
        console.log('分类数据:', categoryData);
        
        // 转换后端返回的数据结构，确保与前端期望的一致
        const formattedCategories = categoryData.map(category => ({
          // 后端可能使用categoryId而不是id
          id: category.id || category.categoryId || `category-${Math.random()}`,
          categoryId: category.categoryId || category.id,
          name: category.name || '未命名分类',
          description: category.description || '暂无描述'
        }));
        
        setCategories(formattedCategories);
      } catch (error) {
        console.error('获取分类列表失败:', error);
        message.error('获取分类列表失败');
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <Spin size="large" />
      </div>
    );
  }

  // 如果没有分类数据，显示空状态
  if (!categories || categories.length === 0) {
    return (
      <div className="category-container">
        <Empty description="暂无分类数据" />
      </div>
    );
  }

  // 确保categories是数组并且每个元素都有id属性
  const validCategories = categories.filter(cat => cat && (cat.id || cat.categoryId));

  // 处理HTML内容，修复图片路径
  const processHtml = (html: string): string => {
    if (!html) return '';
    
    // 替换相对路径
    let processedHtml = html
      .replace(/src=["']\.\.?\/images\//g, 'src="/images/')
      .replace(/src=["']images\//g, 'src="/images/');
    
    // 将<image>标签转换为<img>标签
    processedHtml = processedHtml.replace(/<image/g, '<img');
    
    return processedHtml;
  };

  // 从HTML中提取图片URL和文本
  const extractImageAndText = (html: string): { imageUrl: string, text: string } => {
    const imageMatch = html.match(/src=["']([^"']+)["']/);
    const imageUrl = imageMatch ? imageMatch[1] : '';
    
    // 提取字体文本
    const fontMatch = html.match(/<font[^>]*>(.*?)<\/font>/);
    const text = fontMatch ? fontMatch[1] : '';
    
    return { imageUrl, text };
  };

  // 格式化图片路径
  const formatImagePath = (path: string): string => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    
    if (path.startsWith('./') || path.startsWith('../')) {
      return path.replace(/^\.\.?\//,'');
    }
    
    return path.startsWith('/') ? path : `/${path}`;
  };

  return (
    <div className="category-container">
      <h1 className="page-title">商品分类</h1>
      
      {/* 分类导航 */}
      <div className="category-links">
        {validCategories.map((category, index) => {
          const categoryId = (category.id || category.categoryId || '').toString().toLowerCase();
          return (
            <React.Fragment key={categoryId || index}>
              <Link to={`/products/${categoryId}`}>{category.name}</Link>
              {index < validCategories.length - 1 && <span>|</span>}
            </React.Fragment>
          );
        })}
      </div>

      {/* 分类列表 */}
      <div className="category-list">
        <Row gutter={[16, 16]}>
          {validCategories.map((category, index) => {
            const categoryId = (category.id || category.categoryId || '').toString().toLowerCase();
            const isHtml = category.description && (
              category.description.includes('<') || 
              category.description.includes('>')
            );
            
            // 提取图片URL和文本
            const { imageUrl, text } = isHtml 
              ? extractImageAndText(category.description)
              : { imageUrl: '', text: '' };
            
            const formattedImageUrl = formatImagePath(imageUrl);
            
            return (
              <Col xs={24} sm={12} md={8} lg={6} key={categoryId || index}>
                <Card className="category-item" hoverable>
                  <div className="category-content">
                    <div className="category-header">
                      {formattedImageUrl && (
                        <ImageWithFallback 
                          src={formattedImageUrl}
                          alt={category.name}
                          style={{ width: '50px', height: '50px' }}
                          fallbackSrc="/images/placeholder.png"
                        />
                      )}
                      <span className="category-name">
                        {text || category.name}
                      </span>
                    </div>
                    
                    {!isHtml && category.description && (
                      <div className="category-description">
                        <p>{category.description}</p>
                      </div>
                    )}
                    
                    <Button type="primary" className="view-products-btn">
                      <Link to={`/products/${categoryId}`}>查看商品</Link>
                    </Button>
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
      </div>
    </div>
  );
};

export default CategoryList; 