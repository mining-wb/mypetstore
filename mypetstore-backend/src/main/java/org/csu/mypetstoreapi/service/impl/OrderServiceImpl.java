package org.csu.mypetstoreapi.service.impl;

import com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper;
import jakarta.annotation.Resource;
import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.entity.LineItem;
import org.csu.mypetstoreapi.entity.Order;
import org.csu.mypetstoreapi.entity.OrderStatus;
import org.csu.mypetstoreapi.persistence.LineItemMapper;
import org.csu.mypetstoreapi.persistence.OrderMapper;
import org.csu.mypetstoreapi.persistence.OrderStatusMapper;
import org.csu.mypetstoreapi.service.OrderService;
import org.csu.mypetstoreapi.vo.LineItemVO;
import org.csu.mypetstoreapi.vo.OrderVO;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Date;
import java.util.List;
@Service("OrderService")
public class OrderServiceImpl implements OrderService {
    private static final Logger logger = LoggerFactory.getLogger(OrderServiceImpl.class);
    
    @Resource
    private OrderMapper OrderMapper;
    @Resource
    private OrderStatusMapper OrderStatusMapper;
    @Resource
    private LineItemMapper lineItemMapper;
    @Override
    public CommonResponse<List<OrderStatus>> getOrdersByUsername(String username) {
        List<OrderStatus> orderStatusList=OrderMapper.getOrdersByUsername(username);
        if(orderStatusList.isEmpty()){
            return CommonResponse.createForSuccessMessage("没有订单列表信息");

        }
        return  CommonResponse.createForSuccess(orderStatusList);
    }

    @Override
    public CommonResponse<Order> getOrderById(String username, int orderId) {
        Order order = OrderMapper.getOrdersByID(username, orderId);
        if (order == null) {
            return CommonResponse.createForSuccessMessage("没有订单信息");
        }
        
        // 获取订单项信息
        try {
            List<LineItem> lineItems = lineItemMapper.findByOrderId(orderId);
            logger.info("获取到订单 {} 的 {} 个订单项", orderId, lineItems.size());
            order.setLineItems(lineItems);
        } catch (Exception e) {
            logger.error("获取订单项失败", e);
        }
        
        return CommonResponse.createForSuccess(order);
    }

    @Override
    public void deleteOrder(String username, int orderId) {
        OrderMapper.deleteOrder(username,orderId);
    }

    @Override
    public void updateOrder(String username, int orderId) {
        OrderMapper.updateOrder(username,orderId);
    }

    @Override
    public Order insertOrder(OrderVO order) {
        //getNextid
        String username = order.getUsername();
        logger.info("开始创建订单，用户名: {}", username);
        
        try {
            // 获取全局最大订单ID，而不是用户特定的最大订单ID
            Integer globalMax = OrderMapper.getGlobalMaxId();
            logger.info("查询到当前全局最大订单ID: {}", globalMax);
            int ID = (globalMax == null) ? 1 : globalMax + 1;
            order.setOrderId(ID);
            
            logger.info("设置新订单ID: {}", ID);
            
            //设置订单日期
            if (order.getOrderDate() == null) {
                order.setOrderDate(new Date());
            }
            
            //insertOrder
            Order newOrder = new Order();
            newOrder.setOrderId(order.getOrderId());
            newOrder.setOrderDate(order.getOrderDate());
            newOrder.setUsername(order.getUsername());
            newOrder.setShipAddress1(order.getShipAddress1());
            newOrder.setShipAddress2(order.getShipAddress2());
            newOrder.setShipCity(order.getShipCity());
            newOrder.setShipState(order.getShipState());
            newOrder.setShipZip(order.getShipZip());
            newOrder.setShipCountry(order.getShipCountry());
            newOrder.setBillAddress1(order.getBillAddress1());
            newOrder.setBillAddress2(order.getBillAddress2());
            newOrder.setBillCity(order.getBillCity());
            newOrder.setBillState(order.getBillState());
            newOrder.setBillZip(order.getBillZip());
            newOrder.setBillCountry(order.getBillCountry());
            newOrder.setCourier(order.getCourier() != null ? order.getCourier() : "UPS");
            newOrder.setTotalPrice(order.getTotalPrice());
            newOrder.setBillToFirstName(order.getBillToFirstName());
            newOrder.setBillToLastName(order.getBillToLastName());
            newOrder.setShipToFirstName(order.getShipToFirstName());
            newOrder.setShipToLastName(order.getShipToLastName());
            newOrder.setCreditCard(order.getCreditCard());
            newOrder.setExpiryDate(order.getExpiryDate());
            newOrder.setCardType(order.getCardType());
            newOrder.setLocale(order.getLocale() != null ? order.getLocale() : "zh_CN");
            
            logger.info("准备插入订单到数据库");
            OrderMapper.insert(newOrder);
            logger.info("订单插入成功");
            
            //insertOrderStatus
            OrderStatus orderStatus = new OrderStatus();
            orderStatus.setOrderId(order.getOrderId());
            
            // 检查该订单ID是否已存在订单状态记录
            int orderCount = OrderStatusMapper.countByOrderId(order.getOrderId());
            Integer maxLineNum = OrderStatusMapper.getMaxLineNumByOrderId(order.getOrderId());
            
            // 如果已存在，就使用最大行号+1作为新的行号
            if (orderCount > 0 && maxLineNum != null) {
                orderStatus.setLineNum(maxLineNum + 1);
                logger.info("订单 {} 已有状态记录，使用新的行号: {}", order.getOrderId(), maxLineNum + 1);
            } else {
                // 否则使用1作为默认行号
                orderStatus.setLineNum(1);
                logger.info("订单 {} 无状态记录，使用默认行号: 1", order.getOrderId());
            }
            
            orderStatus.setTimeStamp(new java.sql.Date(System.currentTimeMillis()));
            orderStatus.setStatus(order.getStatus() != null ? order.getStatus() : "P");
            
            logger.info("准备插入订单状态");
            OrderStatusMapper.insert(orderStatus);
            logger.info("订单状态插入成功");
            
            //insertLineItem
            if (order.getLineItems() != null && !order.getLineItems().isEmpty()) {
                logger.info("准备插入订单项，共{}项", order.getLineItems().size());
                
                // 先删除可能存在的旧订单项，避免主键冲突
                try {
                    int orderId = order.getOrderId();
                    int deletedCount = lineItemMapper.deleteByOrderId(orderId);
                    if (deletedCount > 0) {
                        logger.info("已删除订单 {} 的 {} 个旧订单项", orderId, deletedCount);
                    }
                } catch (Exception e) {
                    logger.warn("删除旧订单项时出错，可能是第一次创建订单: {}", e.getMessage());
                }
                
                for (int i = 0; i < order.getLineItems().size(); i++) {
                    LineItemVO lineItem = order.getLineItems().get(i);
                    lineItem.setOrderId(order.getOrderId());
                    
                    try {
                        LineItem newLineItem = new LineItem();
                        newLineItem.setOrderId(lineItem.getOrderId());
                        newLineItem.setItemId(lineItem.getItemId());
                        newLineItem.setLineNumber(lineItem.getLineNumber());
                        newLineItem.setQuantity(lineItem.getQuantity());
                        newLineItem.setUnitPrice(lineItem.getUnitPrice());
                        
                        logger.info("插入订单项: {}", newLineItem);
                        lineItemMapper.insert(newLineItem);
                    } catch (Exception e) {
                        logger.error("插入订单项 {} 失败: {}", lineItem, e.getMessage());
                        throw e;
                    }
                }
                logger.info("订单项插入完成");
            } else {
                logger.warn("订单中没有订单项");
            }
            
            // 获取刚刚插入的订单项
            try {
                List<LineItem> lineItems = lineItemMapper.findByOrderId(order.getOrderId());
                logger.info("获取到新创建订单的 {} 个订单项", lineItems.size());
                newOrder.setLineItems(lineItems);
            } catch (Exception e) {
                logger.warn("获取新创建订单的订单项失败: {}", e.getMessage());
            }
            
            // 返回创建的订单对象
            return newOrder;
        } catch (Exception e) {
            logger.error("创建订单过程中发生错误", e);
            throw e;
        }
    }

    @Override
    public void updateOrderStatus(String username) {
        OrderMapper.updateOrderStatus(username);
    }

}
