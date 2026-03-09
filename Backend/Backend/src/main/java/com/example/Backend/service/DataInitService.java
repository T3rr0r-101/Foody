package com.example.Backend.service;

import com.example.Backend.entity.MenuItem;
import com.example.Backend.entity.Restaurant;
import com.example.Backend.entity.User;
import com.example.Backend.repository.MenuItemRepository;
import com.example.Backend.repository.RestaurantRepository;
import com.example.Backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;

@Service
public class DataInitService implements CommandLineRunner {
    
    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;
    private final PasswordEncoder passwordEncoder;
    
    public DataInitService(UserRepository userRepository, RestaurantRepository restaurantRepository,
                          MenuItemRepository menuItemRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.menuItemRepository = menuItemRepository;
        this.passwordEncoder = passwordEncoder;
    }
    
    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            initializeData();
        }
    }
    
    private void initializeData() {
        // Create admin user
        User admin = new User();
        admin.setName("Admin User");
        admin.setEmail("admin@example.com");
        admin.setPasswordHash(passwordEncoder.encode("admin123"));
        admin.setRole(User.Role.ADMIN);
        userRepository.save(admin);
        
        // Create restaurant owner
        User owner1 = new User();
        owner1.setName("Pizza Palace Owner");
        owner1.setEmail("owner1@example.com");
        owner1.setPasswordHash(passwordEncoder.encode("owner123"));
        owner1.setRole(User.Role.RESTAURANT_OWNER);
        userRepository.save(owner1);
        
        User owner2 = new User();
        owner2.setName("Burger Barn Owner");
        owner2.setEmail("owner2@example.com");
        owner2.setPasswordHash(passwordEncoder.encode("owner123"));
        owner2.setRole(User.Role.RESTAURANT_OWNER);
        userRepository.save(owner2);
        
        // Create customer demo account
        User customer = new User();
        customer.setName("Demo Customer");
        customer.setEmail("customer@example.com");
        customer.setPasswordHash(passwordEncoder.encode("password123"));
        customer.setRole(User.Role.CUSTOMER);
        userRepository.save(customer);
        
        // Create restaurants
        Restaurant restaurant1 = new Restaurant();
        restaurant1.setUser(owner1);
        restaurant1.setName("Pizza Palace");
        restaurant1.setAddress("123 Main St, City");
        restaurantRepository.save(restaurant1);
        
        Restaurant restaurant2 = new Restaurant();
        restaurant2.setUser(owner2);
        restaurant2.setName("Burger Barn");
        restaurant2.setAddress("456 Oak Ave, City");
        restaurantRepository.save(restaurant2);
        
        // Create menu items for Pizza Palace
        MenuItem pizza1 = new MenuItem();
        pizza1.setName("Margherita Pizza");
        pizza1.setDescription("Classic pizza with tomato sauce, mozzarella, and basil");
        pizza1.setPrice(new BigDecimal("12.99"));
        pizza1.setRestaurant(restaurant1);
        pizza1.setStock(50);
        menuItemRepository.save(pizza1);
        
        MenuItem pizza2 = new MenuItem();
        pizza2.setName("Pepperoni Pizza");
        pizza2.setDescription("Pizza with pepperoni and mozzarella cheese");
        pizza2.setPrice(new BigDecimal("14.99"));
        pizza2.setRestaurant(restaurant1);
        pizza2.setStock(40);
        menuItemRepository.save(pizza2);
        
        // Create menu items for Burger Barn
        MenuItem burger1 = new MenuItem();
        burger1.setName("Classic Burger");
        burger1.setDescription("Beef patty with lettuce, tomato, and cheese");
        burger1.setPrice(new BigDecimal("9.99"));
        burger1.setRestaurant(restaurant2);
        burger1.setStock(30);
        menuItemRepository.save(burger1);
        
        MenuItem burger2 = new MenuItem();
        burger2.setName("Chicken Burger");
        burger2.setDescription("Grilled chicken breast with mayo and lettuce");
        burger2.setPrice(new BigDecimal("10.99"));
        burger2.setRestaurant(restaurant2);
        burger2.setStock(25);
        menuItemRepository.save(burger2);
        
        // Additional menu items for Pizza Palace
        MenuItem pizza3 = new MenuItem();
        pizza3.setName("Supreme Pizza");
        pizza3.setDescription("Pizza with pepperoni, mushrooms, bell peppers, and olives");
        pizza3.setPrice(new BigDecimal("16.99"));
        pizza3.setRestaurant(restaurant1);
        pizza3.setStock(30);
        menuItemRepository.save(pizza3);
        
        MenuItem garlic = new MenuItem();
        garlic.setName("Garlic Bread");
        garlic.setDescription("Fresh baked bread with garlic butter");
        garlic.setPrice(new BigDecimal("5.99"));
        garlic.setRestaurant(restaurant1);
        garlic.setStock(60);
        menuItemRepository.save(garlic);
        
        // Additional menu items for Burger Barn
        MenuItem fries = new MenuItem();
        fries.setName("French Fries");
        fries.setDescription("Crispy golden french fries");
        fries.setPrice(new BigDecimal("4.99"));
        fries.setRestaurant(restaurant2);
        fries.setStock(100);
        menuItemRepository.save(fries);
        
        MenuItem shake = new MenuItem();
        shake.setName("Chocolate Milkshake");
        shake.setDescription("Rich chocolate milkshake with whipped cream");
        shake.setPrice(new BigDecimal("6.99"));
        shake.setRestaurant(restaurant2);
        shake.setStock(40);
        menuItemRepository.save(shake);
    }
}