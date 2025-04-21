package org.csu.mypetstoreapi.persistence;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Select;
import org.csu.mypetstoreapi.entity.OrderStatus;

public interface OrderStatusMapper extends BaseMapper<OrderStatus> {
    
    @Select("SELECT COUNT(*) FROM orderstatus WHERE orderid = #{orderId}")
    int countByOrderId(int orderId);
    
    @Select("SELECT MAX(linenum) FROM orderstatus WHERE orderid = #{orderId}")
    Integer getMaxLineNumByOrderId(int orderId);
}
