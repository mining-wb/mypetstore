package org.csu.mypetstoreapi.controller;

import jakarta.servlet.http.HttpSession;
import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.entity.Cart;
import org.csu.mypetstoreapi.entity.CartItem;
import org.csu.mypetstoreapi.entity.QuantityRequest;
import org.csu.mypetstoreapi.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Controller
@RequestMapping("/cart")
public class CartController {
    private static final Logger logger = LoggerFactory.getLogger(CartController.class);
    
    @Autowired
    private CartService cartService;
    
    //获取全部cart信息
    @GetMapping("")
    @ResponseBody
    public CommonResponse<List<CartItem>> getCart(@RequestAttribute String username){
        logger.info("获取购物车请求: 用户={}", username);
        return cartService.getCart(username);
    }
    
    //增加新商品
    @PostMapping("/items/{itemId}")
    @ResponseBody
    public CommonResponse<String> newCartItem(@RequestAttribute String username,
                            @PathVariable String itemId){
        logger.info("添加商品到购物车: 用户名={}, 商品ID={}", username, itemId);
        try {
            cartService.addItemToCart(username, itemId);
            return CommonResponse.createForSuccess("添加成功");
        } catch (Exception e) {
            logger.error("添加商品失败", e);
            return CommonResponse.createForError("添加失败: " + e.getMessage());
        }
    }
    
    //删除旧商品
    @DeleteMapping("/items/{itemId}")
    @ResponseBody
    public CommonResponse<String> deleteCartItem(@RequestAttribute String username,
                               @PathVariable String itemId){
        logger.info("删除购物车商品: 用户={}, 商品ID={}", username, itemId);
        try {
            cartService.removeItem(username, itemId);
            return CommonResponse.createForSuccess("删除成功");
        } catch (Exception e) {
            logger.error("删除商品失败", e);
            return CommonResponse.createForError("删除失败: " + e.getMessage());
        }
    }
    
    //改变商品数量
    @PutMapping("/items/{itemId}")
    @ResponseBody
    public CommonResponse<String> changeCartItemQuantity(
                                   @RequestAttribute String username,
                                   @PathVariable String itemId,
                                   @RequestParam(value = "quantity", required = false) Integer paramQuantity,
                                   @RequestBody(required = false) QuantityRequest bodyQuantity){
        logger.info("修改购物车商品数量: 用户={}, 商品ID={}", username, itemId);
        try {
            // 优先使用URL参数，如果不存在则尝试从请求体获取
            int quantity = 0;
            if (paramQuantity != null) {
                quantity = paramQuantity;
                logger.info("从URL参数获取数量: {}", quantity);
            } else if (bodyQuantity != null) {
                quantity = bodyQuantity.getQuantity();
                logger.info("从请求体获取数量: {}", quantity);
            } else {
                return CommonResponse.createForError("未提供商品数量");
            }
            
            cartService.ChangeCartItemQuantity(username, itemId, quantity);
            return CommonResponse.createForSuccess("修改数量成功");
        } catch (Exception e) {
            logger.error("修改商品数量失败", e);
            return CommonResponse.createForError("修改数量失败: " + e.getMessage());
        }
    }
    
    //更新购物车
    @PutMapping("")
    @ResponseBody
    public CommonResponse<String> updateCart(@RequestAttribute String username){
        logger.info("更新购物车: 用户={}", username);
        try {
            cartService.updateCart(username);
            return CommonResponse.createForSuccess("更新购物车成功");
        } catch (Exception e) {
            logger.error("更新购物车失败", e);
            return CommonResponse.createForError("更新购物车失败: " + e.getMessage());
        }
    }
    
    //删除购物车
    @DeleteMapping("")
    @ResponseBody
    public CommonResponse<String> deleteCart(@RequestAttribute String username){
        logger.info("清空购物车: 用户={}", username);
        try {
            cartService.clearCart(username);
            return CommonResponse.createForSuccess("清空购物车成功");
        } catch (Exception e) {
            logger.error("清空购物车失败", e);
            return CommonResponse.createForError("清空购物车失败: " + e.getMessage());
        }
    }
}