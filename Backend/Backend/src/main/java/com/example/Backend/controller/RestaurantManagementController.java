package com.example.Backend.controller;

import com.example.Backend.entity.MenuItem;
import com.example.Backend.entity.Restaurant;
import com.example.Backend.entity.User;
import com.example.Backend.repository.MenuItemRepository;
import com.example.Backend.repository.RestaurantRepository;
import com.example.Backend.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/restaurant")
@CrossOrigin(origins = "http://localhost:3000")
public class RestaurantManagementController {
    
    private final MenuItemRepository menuItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;
    
    public RestaurantManagementController(MenuItemRepository menuItemRepository,
                                        RestaurantRepository restaurantRepository,
                                        UserRepository userRepository) {
        this.menuItemRepository = menuItemRepository;
        this.restaurantRepository = restaurantRepository;
        this.userRepository = userRepository;
    }
    
    @GetMapping("/menu")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public ResponseEntity<List<MenuItem>> getMyMenu(Authentication authentication) {
        String ownerEmail = authentication.getName();
        User owner = userRepository.findByEmail(ownerEmail)
            .orElseThrow(() -> new RuntimeException("Owner not found"));
        Restaurant restaurant = restaurantRepository.findByUserId(owner.getId())
            .orElseThrow(() -> new RuntimeException("Restaurant not found"));
        
        List<MenuItem> menuItems = menuItemRepository.findByRestaurantId(restaurant.getId());
        return ResponseEntity.ok(menuItems);
    }
    
    @PostMapping("/menu")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public ResponseEntity<MenuItem> addMenuItem(@Valid @RequestBody MenuItem menuItem, 
                                              Authentication authentication) {
        try {
            String ownerEmail = authentication.getName();
            User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new RuntimeException("Owner not found"));
            Restaurant restaurant = restaurantRepository.findByUserId(owner.getId())
                .orElseThrow(() -> new RuntimeException("Restaurant not found"));
            
            menuItem.setRestaurant(restaurant);
            MenuItem savedItem = menuItemRepository.save(menuItem);
            return ResponseEntity.ok(savedItem);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/menu/{id}")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public ResponseEntity<MenuItem> updateMenuItem(@PathVariable Long id, 
                                                 @Valid @RequestBody MenuItem menuItem,
                                                 Authentication authentication) {
        try {
            String ownerEmail = authentication.getName();
            User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new RuntimeException("Owner not found"));
            Restaurant restaurant = restaurantRepository.findByUserId(owner.getId())
                .orElseThrow(() -> new RuntimeException("Restaurant not found"));
            
            MenuItem existingItem = menuItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Menu item not found"));
            
            if (!existingItem.getRestaurant().getId().equals(restaurant.getId())) {
                return ResponseEntity.badRequest().build();
            }
            
            menuItem.setId(id);
            menuItem.setRestaurant(restaurant);
            MenuItem savedItem = menuItemRepository.save(menuItem);
            return ResponseEntity.ok(savedItem);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/menu/{id}")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public ResponseEntity<Void> deleteMenuItem(@PathVariable Long id, Authentication authentication) {
        try {
            String ownerEmail = authentication.getName();
            User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new RuntimeException("Owner not found"));
            Restaurant restaurant = restaurantRepository.findByUserId(owner.getId())
                .orElseThrow(() -> new RuntimeException("Restaurant not found"));
            
            MenuItem existingItem = menuItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Menu item not found"));
            
            if (!existingItem.getRestaurant().getId().equals(restaurant.getId())) {
                return ResponseEntity.badRequest().build();
            }
            
            menuItemRepository.deleteById(id);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}