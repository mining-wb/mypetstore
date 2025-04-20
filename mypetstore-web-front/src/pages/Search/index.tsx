import React, { useState, useEffect, memo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, Empty, Typography, Spin, List } from 'antd';
import { catalogApi } from '../../services/api';
import './index.less';

const { Title, Text } = Typography;

interface Product {
  id: string;
  productId?: string;
  name: string;
  description: string;
  categoryId: string;
  price?: number;
  listPrice?: number;
  image?: string;
}

// 安全地解析HTML内容
const SafeHtml = ({ html }: { html: string }) => {
  // 尝试从HTML中提取图片URL
  const extractImageUrl = (html: string): string | null => {
    const imgRegex = /<img.*?src="(.*?)".*?>/i;
    const imgMatch = html.match(imgRegex);
    if (imgMatch && imgMatch[1]) {
      return imgMatch[1];
    }
    
    const imageRegex = /<image.*?src="(.*?)".*?>/i;
    const imageMatch = html.match(imageRegex);
    if (imageMatch && imageMatch[1]) {
      return imageMatch[1];
    }
    
    return null;
  };

  // 从HTML中提取纯文本
  const extractTextFromHtml = (html: string): string => {
    return html.replace(/<[^>]*>/g, ' ').trim();
  };

  // 检查是否包含HTML标签
  const containsHtml = /<[a-z][\s\S]*>/i.test(html);
  
  if (!containsHtml) {
    return <span>{html}</span>;
  }

  return (
    <div className="safe-html">
      {extractTextFromHtml(html)}
    </div>
  );
};

// 使用修改后的ProductList组件
const ProductList = memo(({ products }: { products: Product[] }) => (
  <List
    grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4 }}
    dataSource={products}
    renderItem={(item) => {
      // 提取description中可能包含的图片URL
      const imgRegex = /<img.*?src="(.*?)".*?>/i;
      const imageRegex = /<image.*?src="(.*?)".*?>/i;
      
      let imageUrl = item.image || '';
      let descText = item.description || '';
      
      // 从描述中提取图片URL
      const imgMatch = descText.match(imgRegex) || descText.match(imageRegex);
      if (imgMatch && imgMatch[1]) {
        imageUrl = imgMatch[1];
        // 移除图片标签以避免重复显示
        descText = descText.replace(/<img.*?>|<image.*?>/gi, '').trim();
      }
      
      // 确保图片路径是绝对路径
      if (imageUrl && !imageUrl.startsWith('http') && !imageUrl.startsWith('/')) {
        imageUrl = `/${imageUrl}`;
      }
      
      return (
        <List.Item key={`list-item-${item.id}`}>
          <Link to={`/items/${item.id}`}>
            <Card
              hoverable
              className="product-card"
              cover={
                <div className="product-image-container">
                  <img
                    alt={item.name}
                    src={imageUrl || '/images/default-product.jpg'}
                    onError={(e) => { 
                      (e.target as HTMLImageElement).src = '/images/default-product.jpg';
                    }}
                    style={{ height: 200, objectFit: 'cover' }}
                  />
                </div>
              }
            >
              <div className="product-info">
                <Title level={5} className="product-title">{item.name}</Title>
                <div className="product-description">
                  <SafeHtml html={descText} />
                </div>
                <Text className="product-price">
                  {(() => {
                    // 使用多个可能的价格字段
                    const priceValue = item.price || item.listPrice;
                    
                    // 尝试解析价格数据
                    if (priceValue === undefined || priceValue === null || priceValue === '') {
                      return '¥价格未知';
                    }
                    
                    try {
                      // 尝试将价格转换为数字并格式化
                      const priceNum = typeof priceValue === 'number' 
                        ? priceValue 
                        : parseFloat(String(priceValue));
                      
                      // 检查是否是有效数字
                      if (isNaN(priceNum)) {
                        return '¥价格未知';
                      }
                      
                      return `¥${priceNum.toFixed(2)}`;
                    } catch (e) {
                      console.error('价格格式化失败:', priceValue, e);
                      return '¥价格未知';
                    }
                  })()}
                </Text>
              </div>
            </Card>
          </Link>
        </List.Item>
      );
    }}
  />
));

const SearchResults: React.FC = () => {
  const { keyword } = useParams<{ keyword: string }>();
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (keyword) {
      searchProducts();
    }
  }, [keyword]);

  const searchProducts = async () => {
    try {
      setLoading(true);
      const response = await catalogApi.searchProducts(keyword || '');
      console.log('搜索结果数据结构:', response);
      
      // 详细检查每个产品的数据
      let processedResults: Product[] = [];
      
      if (response.data && Array.isArray(response.data)) {
        processedResults = response.data.map(product => {
          // 统一处理字段，确保字段名一致
          const processedProduct: Product = {
            id: product.productId || product.id || '',
            productId: product.productId || product.id || '',
            name: product.name || '',
            description: product.description || '',
            categoryId: product.categoryId || '',
            // 处理价格字段，可能来自不同名称
            price: product.listPrice || product.price || null,
            listPrice: product.listPrice || product.price || null,
            image: product.image || ''
          };
          
          console.log('处理后的产品:', processedProduct);
          return processedProduct;
        });
      }
      
      setSearchResults(processedResults);
    } catch (error) {
      console.error('Failed to search products:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!keyword) {
    return <Empty description="请输入搜索关键词" />;
  }

  return (
    <div className="search-results">
      <Title level={2}>搜索结果: {keyword}</Title>
      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
        </div>
      ) : searchResults.length === 0 ? (
        <Empty description="未找到相关商品" />
      ) : (
        <ProductList products={searchResults} />
      )}
    </div>
  );
};

export default SearchResults; 