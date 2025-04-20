package org.csu.mypetstoreapi.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.util.Date;

@TableName("orderstatus")
@Data
public class OrderStatus {
    @TableId("orderid")
    private int orderId;
    @TableField("linenum")
    private int lineNum;
    @TableField("timestamp")
    private Date timeStamp;
    private String status;
}