package org.csu.mypetstoreapi.controller;


import jakarta.servlet.http.HttpSession;
import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.entity.Cart;
import org.csu.mypetstoreapi.entity.Order;
import org.csu.mypetstoreapi.entity.OrderStatus;
import org.csu.mypetstoreapi.service.AccountService;
import org.csu.mypetstoreapi.service.CartService;
import org.csu.mypetstoreapi.service.CatalogService;
import org.csu.mypetstoreapi.service.OrderService;
import org.csu.mypetstoreapi.vo.OrderVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Controller
@RequestMapping("/order")
public class OrderController{
    private static final Logger logger = LoggerFactory.getLogger(OrderController.class);
    
    @Autowired
    private OrderService orderService;
    @Autowired
    private CartService CartService;
    //创建订单
    @PostMapping("/orders")
    @ResponseBody
    public CommonResponse<Order> newOrder(@RequestAttribute String username,
                         @RequestBody OrderVO orderVO){
        try {
            logger.info("接收到创建订单请求，用户名: {}", username);
            logger.info("订单数据: {}", orderVO);
            
            // 确保订单包含用户名
            if (orderVO.getUsername() == null || orderVO.getUsername().isEmpty()) {
                logger.info("订单中没有用户名，设置为: {}", username);
                orderVO.setUsername(username);
            }
            
            logger.info("开始创建订单...");
            Order createdOrder = orderService.insertOrder(orderVO);
            logger.info("订单创建成功，订单ID: {}", createdOrder.getOrderId());
            
            logger.info("开始清空购物车");
            CartService.clearCart(username);
            logger.info("购物车已清空，返回订单数据");
            
            // 为了显示订单详情，需要再次查询完整的订单信息
            CommonResponse<Order> orderResponse = orderService.getOrderById(username, createdOrder.getOrderId());
            if (orderResponse.isSuccess() && orderResponse.getData() != null) {
                return CommonResponse.createForSuccess(orderResponse.getData());
            }
            
            // 如果无法获取完整订单，则返回基本订单信息
            return CommonResponse.createForSuccess(createdOrder);
        } catch (Exception e) {
            logger.error("创建订单失败", e);
            return CommonResponse.createForError("创建订单失败: " + e.getMessage());
        }
    }
    //获取订单列表
    @GetMapping("/orders")
    @ResponseBody
    public CommonResponse<List<OrderStatus>> getOrders(@RequestAttribute String username){
        logger.info("获取用户订单列表, 用户名: {}", username);
        CommonResponse<List<OrderStatus>> response = orderService.getOrdersByUsername(username);
        
        // 额外日志记录查询结果
        if (response.isSuccess() && response.getData() != null) {
            logger.info("成功获取到用户 {} 的 {} 个订单", username, response.getData().size());
        } else {
            logger.info("用户 {} 没有订单记录或查询失败: {}", username, response.getMsg());
        }
        
        return response;
    }
    //获取订单
    @GetMapping("/orders/{orderId}")
    @ResponseBody
    public  CommonResponse<Order> getOrder(@RequestAttribute String username,
                                           @PathVariable String orderId){
        logger.info("获取订单详情, 用户名: {}, 订单ID: {}", username, orderId);
        return orderService.getOrderById(username,Integer.parseInt(orderId));

    }
    //删除订单
    @DeleteMapping("/orders/{orderId}")
    @ResponseBody
    public CommonResponse<String> deleteOrder(@RequestAttribute String username,
                                             @PathVariable String orderId){
        try {
            logger.info("删除订单, 用户名: {}, 订单ID: {}", username, orderId);
            orderService.deleteOrder(username,Integer.parseInt(orderId));
            return CommonResponse.createForSuccessMessage("订单删除成功");
        } catch (Exception e) {
            logger.error("删除订单失败", e);
            return CommonResponse.createForError("删除订单失败: " + e.getMessage());
        }
    }
    //上传订单
    @PutMapping("/orders/{orderId}/status")
    @ResponseBody
    public CommonResponse<String> updateOrder(@RequestAttribute String username,
                             @PathVariable String orderId){
        try {
            logger.info("更新订单状态, 用户名: {}, 订单ID: {}", username, orderId);
            orderService.updateOrder(username,Integer.parseInt(orderId));
            orderService.updateOrderStatus(username);
            return CommonResponse.createForSuccessMessage("订单状态更新成功");
        } catch (Exception e) {
            logger.error("更新订单状态失败", e);
            return CommonResponse.createForError("更新订单状态失败: " + e.getMessage());
        }
    }
}