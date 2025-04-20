package org.csu.mypetstoreapi.service.impl;

import jakarta.annotation.Resource;
import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.entity.Cart;
import org.csu.mypetstoreapi.entity.CartItem;
import org.csu.mypetstoreapi.entity.Category;
import org.csu.mypetstoreapi.persistence.CartMapper;
import org.csu.mypetstoreapi.service.CartService;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.ArrayList;
import java.util.List;

@Service("CartService")
public class CartServiceImpl implements CartService {
    private static final Logger logger = LoggerFactory.getLogger(CartServiceImpl.class);
    
    @Resource
    private CartMapper CartMapper;

    @Override
    public CommonResponse<List<CartItem>> getCart(String username) {
        logger.info("获取用户购物车: {}", username);
        List<CartItem> cartItem = CartMapper.getCartItem(username);
        if(cartItem.isEmpty()){
            logger.info("用户 {} 的购物车为空", username);
            return CommonResponse.createForSuccessMessage("没有购物车信息");
        }
        logger.info("找到用户 {} 的购物车项: {} 件商品", username, cartItem.size());
        return CommonResponse.createForSuccess(cartItem);
    }

    @Override
    public void addItemToCart(String username, String itemId) {
        logger.info("添加商品到购物车: 用户={}, 商品ID={}", username, itemId);
        CartMapper.addItemToCart(username, itemId);
    }

    @Override
    public void removeItem(String username, String itemId) {
        logger.info("从购物车移除商品: 用户={}, 商品ID={}", username, itemId);
        CartMapper.removeItem(username, itemId);
    }

    @Override
    public void clearCart(String username) {
        logger.info("清空购物车: 用户={}", username);
        CartMapper.clearCart(username);
    }

    @Override
    public void updateCart(String username) {
        logger.info("更新购物车: 用户={}", username);
        CartMapper.updateCart(username);
    }

    @Override
    public void ChangeCartItemQuantity(String username, String itemId, int quantity) {
        logger.info("修改购物车商品数量: 用户={}, 商品ID={}, 数量={}", username, itemId, quantity);
        if (quantity > 0) {
            CartMapper.ChangeCartItemQuantity(username, itemId, quantity);
        } else if (quantity == 0) {
            CartMapper.removeItem(username, itemId);
        }
    }
}
