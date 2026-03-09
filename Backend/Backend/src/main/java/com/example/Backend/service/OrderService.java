package com.example.Backend.service;

import com.example.Backend.dto.OrderRequest;
import com.example.Backend.entity.*;
import com.example.Backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {
    
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;
    private final MenuItemRepository menuItemRepository;
    private final RestaurantRepository restaurantRepository;
    
    public OrderService(OrderRepository orderRepository, OrderItemRepository orderItemRepository,
                       UserRepository userRepository, MenuItemRepository menuItemRepository,
                       RestaurantRepository restaurantRepository) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.userRepository = userRepository;
        this.menuItemRepository = menuItemRepository;
        this.restaurantRepository = restaurantRepository;
    }
    
    @Transactional
    public Order placeOrder(String customerEmail, OrderRequest request) {
        User customer = userRepository.findByEmail(customerEmail)
            .orElseThrow(() -> new RuntimeException("Customer not found"));
        
        // Get first menu item to determine restaurant
        MenuItem firstItem = menuItemRepository.findById(request.getItems().get(0).getMenuItemId())
            .orElseThrow(() -> new RuntimeException("Menu item not found"));
        
        Restaurant restaurant = firstItem.getRestaurant();
        
        // Validate all items belong to same restaurant
        for (OrderRequest.OrderItemRequest item : request.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(item.getMenuItemId())
                .orElseThrow(() -> new RuntimeException("Menu item not found"));
            if (!menuItem.getRestaurant().getId().equals(restaurant.getId())) {
                throw new RuntimeException("All items must be from the same restaurant");
            }
            if (menuItem.getStock() < item.getQuantity()) {
                throw new RuntimeException("Insufficient stock for " + menuItem.getName());
            }
        }
        
        // Calculate total price
        BigDecimal totalPrice = BigDecimal.ZERO;
        for (OrderRequest.OrderItemRequest item : request.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(item.getMenuItemId()).get();
            totalPrice = totalPrice.add(menuItem.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
        }
        
        // Create order
        Order order = new Order();
        order.setCustomer(customer);
        order.setRestaurant(restaurant);
        order.setTotalPrice(totalPrice);
        order.setDeliveryAddress(request.getDeliveryAddress());
        order = orderRepository.save(order);
        
        // Create order items and update stock
        for (OrderRequest.OrderItemRequest item : request.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(item.getMenuItemId()).get();
            
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setMenuItem(menuItem);
            orderItem.setQuantity(item.getQuantity());
            orderItemRepository.save(orderItem);
            
            // Update stock
            menuItem.setStock(menuItem.getStock() - item.getQuantity());
            menuItemRepository.save(menuItem);
        }
        
        return order;
    }
    
    public List<Order> getCustomerOrders(String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
            .orElseThrow(() -> new RuntimeException("Customer not found"));
        return orderRepository.findByCustomerId(customer.getId());
    }
    
    public List<Order> getRestaurantOrders(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
            .orElseThrow(() -> new RuntimeException("Owner not found"));
        Restaurant restaurant = restaurantRepository.findByUserId(owner.getId())
            .orElseThrow(() -> new RuntimeException("Restaurant not found"));
        return orderRepository.findByRestaurantId(restaurant.getId());
    }
    
    public Order updateOrderStatus(Long orderId, Order.OrderStatus status, String ownerEmail) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        User owner = userRepository.findByEmail(ownerEmail)
            .orElseThrow(() -> new RuntimeException("Owner not found"));
        Restaurant restaurant = restaurantRepository.findByUserId(owner.getId())
            .orElseThrow(() -> new RuntimeException("Restaurant not found"));
        
        if (!order.getRestaurant().getId().equals(restaurant.getId())) {
            throw new RuntimeException("Unauthorized to update this order");
        }
        
        order.setStatus(status);
        return orderRepository.save(order);
    }
}