package org.csu.mypetstoreapi.persistence;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;
import org.springframework.stereotype.Repository;
import org.csu.mypetstoreapi.entity.Signon;

@Mapper
@Repository
public interface SignOnMapper extends BaseMapper<Signon>{
    
    /**
     * 直接使用SQL更新密码
     * @param username 用户名
     * @param password 新密码
     * @return 更新的行数
     */
    @Update("UPDATE signon SET password = #{password} WHERE username = #{username}")
    int updatePassword(@Param("username") String username, @Param("password") String password);
}