package org.csu.mypetstoreapi.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.Setter;

@Data
@TableName("profile")
public class Profile {
    @TableId(value="userid",type=IdType.INPUT)
    private String username;
    @TableField("favcategory")
    private String favouriteCategoryId;
    @TableField("langpref")
    private String languagePreference;
    @TableField("mylistopt")
    private boolean listOption;
    @TableField("banneropt")
    private boolean bannerOption;
}