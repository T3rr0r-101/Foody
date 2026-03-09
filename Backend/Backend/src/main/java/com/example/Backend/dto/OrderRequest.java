package com.example.Backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;
import java.util.List;

@Data
public class OrderRequest {
    @NotEmpty
    private List<OrderItemRequest> items;
    
    @NotBlank
    private String deliveryAddress;
    
    @Data
    public static class OrderItemRequest {
        private Long menuItemId;
        private Integer quantity;
    }
}