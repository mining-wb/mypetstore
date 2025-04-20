package org.csu.mypetstoreapi.persistence;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.csu.mypetstoreapi.entity.LineItem;

import java.util.List;

public interface LineItemMapper extends BaseMapper<LineItem> {
    @Delete("DELETE FROM lineitem WHERE orderid = #{orderId}")
    int deleteByOrderId(@Param("orderId") int orderId);
    
    @Select("SELECT * FROM lineitem WHERE orderid = #{orderId}")
    List<LineItem> findByOrderId(@Param("orderId") int orderId);
}
