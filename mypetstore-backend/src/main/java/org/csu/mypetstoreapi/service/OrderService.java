package org.csu.mypetstoreapi.service;

import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.entity.Order;
import org.csu.mypetstoreapi.entity.OrderStatus;
import org.csu.mypetstoreapi.entity.Product;
import org.csu.mypetstoreapi.vo.OrderVO;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.List;
@Service
public interface OrderService {

    CommonResponse<List<OrderStatus>> getOrdersByUsername(String username);

    CommonResponse<Order> getOrderById(String username,int orderId);

    void deleteOrder(String username, int orderId);

    void updateOrder(String username, int orderId);

    Order insertOrder(OrderVO orderVO);

    void updateOrderStatus(String username);
}
