import React, { useState } from 'react';
import { Image } from 'antd';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  fallbackSrc?: string;
  style?: React.CSSProperties;
  className?: string;
}

const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  fallbackSrc = '/images/placeholder.png',
  style,
  className,
}) => {
  const [error, setError] = useState(false);

  // 处理图片路径，确保对外部URL和相对路径都有效
  const processImageUrl = (url: string): string => {
    if (!url) return fallbackSrc;
    
    // 如果是完整URL，直接返回
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    
    // 处理HTML img标签中的src属性
    if (url.includes('<image') || url.includes('<img')) {
      const srcMatch = url.match(/src=["']([^"']+)["']/);
      if (srcMatch && srcMatch[1]) {
        return processImageUrl(srcMatch[1]);
      }
    }
    
    // 处理相对路径，确保以/开头
    if (url.startsWith('./')) {
      url = url.substring(2); // 去除开头的./
    }
    
    return url.startsWith('/') ? url : `/${url}`;
  };

  const processedSrc = error ? fallbackSrc : processImageUrl(src);
  
  // 如果src是HTML标签，但没有提取到有效的图片URL，则显示占位图片
  if (src && (src.includes('<image') || src.includes('<img')) && !processedSrc.includes('http') && !processedSrc.includes('/images/')) {
    return (
      <Image
        src={fallbackSrc}
        alt={alt}
        style={style}
        className={className}
        preview={false}
      />
    );
  }

  return (
    <Image
      src={processedSrc}
      alt={alt}
      style={style}
      className={className}
      onError={() => setError(true)}
      fallback={fallbackSrc}
      preview={!error}
    />
  );
};

export default ImageWithFallback; 