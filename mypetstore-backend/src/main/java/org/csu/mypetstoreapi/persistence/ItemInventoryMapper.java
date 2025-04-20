package org.csu.mypetstoreapi.persistence;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.csu.mypetstoreapi.entity.ItemInventory;
import org.springframework.stereotype.Repository;

@Repository
public interface ItemInventoryMapper extends BaseMapper<ItemInventory> {
}
