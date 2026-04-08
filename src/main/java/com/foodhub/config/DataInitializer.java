package com.foodhub.config;

import com.foodhub.entity.Restaurant;
import com.foodhub.entity.MenuItem;
import com.foodhub.repository.RestaurantRepository;
import com.foodhub.repository.MenuItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {
    @Autowired
    private RestaurantRepository restaurantRepository;
    @Autowired
    private MenuItemRepository menuItemRepository;

    @Override
    public void run(String... args) throws Exception {
        // Create Restaurants
        Restaurant pizza = new Restaurant("Pizza Paradise", "Delicious wood-fired pizzas", 
            "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=500", 
            4.8, 30, "Italian", 10.0, 2.99);
        pizza = restaurantRepository.save(pizza);

        Restaurant burger = new Restaurant("Burger Barn", "Juicy handmade burgers",
            "https://images.unsplash.com/photo-1550547660-d9450f859349?w=500",
            4.6, 25, "American", 8.0, 1.99);
        burger = restaurantRepository.save(burger);

        Restaurant sushi = new Restaurant("Sushi Sensation", "Fresh authentic sushi",
            "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=500",
            4.9, 35, "Japanese", 15.0, 3.99);
        sushi = restaurantRepository.save(sushi);

        Restaurant thai = new Restaurant("Thai Spice", "Authentic Thai cuisine",
            "https://images.unsplash.com/photo-1455619452474-d2be8b1e4e31?w=500",
            4.7, 28, "Thai", 12.0, 2.49);
        thai = restaurantRepository.save(thai);

        // Menu Items for Pizza
        menuItemRepository.save(new MenuItem(pizza.getId(), "Margherita Pizza", 
            "Fresh mozzarella, basil, tomato sauce", 12.99,
            "https://images.unsplash.com/photo-1598023696416-0193a66105d9?w=500", "Pizza", 15));
        menuItemRepository.save(new MenuItem(pizza.getId(), "Pepperoni Pizza",
            "Loaded with pepperoni and cheese", 13.99,
            "https://images.unsplash.com/photo-1628840042765-356cda07f4ee?w=500", "Pizza", 15));

        // Menu Items for Burger
        menuItemRepository.save(new MenuItem(burger.getId(), "Classic Burger",
            "Beef patty, lettuce, tomato, onion", 9.99,
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500", "Burger", 12));
        menuItemRepository.save(new MenuItem(burger.getId(), "Double Burger",
            "Double beef patties with cheese", 12.99,
            "https://images.unsplash.com/photo-1550547660-d9450f859349?w=500", "Burger", 15));

        // Menu Items for Sushi
        menuItemRepository.save(new MenuItem(sushi.getId(), "California Roll",
            "Crab, avocado, cucumber", 8.99,
            "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=500", "Roll", 10));
        menuItemRepository.save(new MenuItem(sushi.getId(), "Spicy Tuna Roll",
            "Tuna with spicy mayo", 9.99,
            "https://images.unsplash.com/photo-1553429784-e91953dec042?w=500", "Roll", 10));

        // Menu Items for Thai
        menuItemRepository.save(new MenuItem(thai.getId(), "Pad Thai",
            "Stir-fried noodles with shrimp and peanuts", 10.99,
            "https://images.unsplash.com/photo-1455619452474-d2be8b1e4e31?w=500", "Noodles", 12));
        menuItemRepository.save(new MenuItem(thai.getId(), "Green Curry",
            "Coconut green curry with chicken", 11.99,
            "https://images.unsplash.com/photo-1435539414403-a3a48667d86b?w=500", "Curry", 15));
    }
}
