package org.csu.mypetstoreapi.persistence;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.*;
import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.entity.Order;
import org.csu.mypetstoreapi.entity.OrderStatus;
import org.csu.mypetstoreapi.vo.OrderVO;

import java.util.List;
@Mapper
public interface OrderMapper extends BaseMapper<Order> {
    @Select("SELECT o.orderid, MIN(os.linenum) as linenum, MAX(os.timestamp) as timestamp, MAX(os.status) as status " +
            "FROM orders o JOIN orderstatus os ON o.orderid = os.orderid " +
            "WHERE o.userid = #{username} " +
            "GROUP BY o.orderid " +
            "ORDER BY o.orderid DESC")
    List<OrderStatus> getOrdersByUsername(String username);
    @Update("UPDATE orders SET status='COMPLETED' WHERE orderid= #{orderid} AND userid= #{username}")
    void updateOrder(String username, int orderid);
    @Select("SELECT * FROM orders WHERE orderid= #{orderid} AND userid= #{username}")
    Order getOrdersByID(String username, int orderid);
    @Delete("DELETE FROM orders WHERE orderid= #{orderid} AND userid= #{username}")
    void deleteOrder(String username, int orderid);
    @Select("SELECT MAX(orderid) AS max_orderid FROM orders WHERE userid= #{username}")
    Integer getMaxId(String username);
    @Select("SELECT MAX(orderid) AS max_orderid FROM orders")
    Integer getGlobalMaxId();
    @Update("UPDATE orderstatus SET status='COMPLETED' WHERE orderid IN (SELECT orderid FROM orders WHERE userid= #{username})")
    void updateOrderStatus(String username);
}