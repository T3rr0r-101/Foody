package com.example.Backend.controller;

import com.example.Backend.dto.OrderRequest;
import com.example.Backend.entity.Order;
import com.example.Backend.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:3000")
public class OrderController {
    
    private final OrderService orderService;
    
    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }
    
    @PostMapping
    public ResponseEntity<Order> placeOrder(@Valid @RequestBody OrderRequest request, 
                                          Authentication authentication) {
        try {
            String customerEmail = authentication.getName();
            Order order = orderService.placeOrder(customerEmail, request);
            return ResponseEntity.ok(order);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/my")
    public ResponseEntity<List<Order>> getMyOrders(Authentication authentication) {
        String customerEmail = authentication.getName();
        List<Order> orders = orderService.getCustomerOrders(customerEmail);
        return ResponseEntity.ok(orders);
    }
    
    @GetMapping("/restaurant")
    public ResponseEntity<List<Order>> getRestaurantOrders(Authentication authentication) {
        String ownerEmail = authentication.getName();
        List<Order> orders = orderService.getRestaurantOrders(ownerEmail);
        return ResponseEntity.ok(orders);
    }
    
    @PutMapping("/{orderId}/status")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long orderId, 
                                                 @RequestParam Order.OrderStatus status,
                                                 Authentication authentication) {
        try {
            String ownerEmail = authentication.getName();
            Order order = orderService.updateOrderStatus(orderId, status, ownerEmail);
            return ResponseEntity.ok(order);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}