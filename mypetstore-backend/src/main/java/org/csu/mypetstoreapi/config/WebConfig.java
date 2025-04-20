package org.csu.mypetstoreapi.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.servlet.HandlerInterceptor;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    private static final Logger logger = LoggerFactory.getLogger(WebConfig.class);

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        logger.info("Configuring CORS mappings...");
        registry.addMapping("/**")
                .allowedOrigins("http://localhost:3000")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
        logger.info("CORS mappings configured successfully");
    }
    
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        logger.info("Configuring interceptors...");
        registry.addInterceptor(new UsernameHeaderInterceptor())
                .addPathPatterns("/cart/**", "/order/**");
        logger.info("Interceptors configured successfully");
    }
    
    /**
     * 拦截器：将请求头中的username信息设置为请求属性
     */
    public static class UsernameHeaderInterceptor implements HandlerInterceptor {
        private static final Logger logger = LoggerFactory.getLogger(UsernameHeaderInterceptor.class);
        
        @Override
        public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
            String username = request.getHeader("X-User-Name");
            if (username == null) {
                username = request.getHeader("username");
            }
            
            if (username != null && !username.isEmpty()) {
                logger.info("设置用户名请求属性: {}", username);
                request.setAttribute("username", username);
            } else {
                logger.warn("请求头中未找到用户名信息");
            }
            
            return true; // 继续执行
        }
    }
} 