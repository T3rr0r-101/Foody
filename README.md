# Online Food Ordering App

A full-stack web application for online food ordering built with React.js frontend and Spring Boot backend.

## Features

### Customer Features
- User registration and authentication
- Browse restaurants and menu items
- Search functionality for food items
- Shopping cart management
- Order placement with delivery address
- Order history and status tracking

### Restaurant Owner Features
- Restaurant dashboard
- Menu management (Add, Update, Delete items)
- Order management and status updates
- Inventory tracking

### Admin Features
- User and restaurant management
- System-wide monitoring

## Technology Stack

### Backend
- **Framework**: Spring Boot 3.5.5
- **Database**: MySQL 8.x
- **Security**: Spring Security with JWT
- **ORM**: JPA/Hibernate
- **Language**: Java 17

### Frontend
- **Framework**: React.js 19.1.1
- **HTTP Client**: Axios
- **Routing**: React Router DOM
- **Styling**: Custom CSS

## Setup Instructions

### Prerequisites
- Java 17 or higher
- Node.js 16 or higher
- MySQL 8.x
- Maven 3.6+

### Database Setup
1. Install MySQL and create a database:
```sql
CREATE DATABASE food_ordering_db;
```

2. Update database credentials in `Backend/Backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### Backend Setup
1. Navigate to the backend directory:
```bash
cd Backend/Backend
```

2. Install dependencies and run:
```bash
mvn clean install
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

### Frontend Setup
1. Navigate to the frontend directory:
```bash
cd frontend/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will start on `http://localhost:3000`

## Demo Accounts

The application comes with pre-populated demo accounts:

### Customer Account
- **Email**: customer@example.com
- **Password**: password123

### Restaurant Owner Accounts
- **Email**: owner1@example.com (Pizza Palace)
- **Password**: owner123

- **Email**: owner2@example.com (Burger Barn)
- **Password**: owner123

### Admin Account
- **Email**: admin@example.com
- **Password**: admin123

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Customer registration

### Public Endpoints
- `GET /api/restaurants` - Get all restaurants
- `GET /api/restaurants/{id}` - Get restaurant by ID
- `GET /api/menu` - Get all menu items
- `GET /api/menu/restaurant/{restaurantId}` - Get menu by restaurant
- `GET /api/menu/search?keyword={keyword}` - Search menu items

### Protected Endpoints (Require Authentication)
- `POST /api/orders` - Place order (Customer)
- `GET /api/orders/my` - Get customer orders (Customer)
- `GET /api/orders/restaurant` - Get restaurant orders (Restaurant Owner)
- `PUT /api/orders/{orderId}/status` - Update order status (Restaurant Owner)
- `GET /api/restaurant/menu` - Get restaurant's menu (Restaurant Owner)
- `POST /api/restaurant/menu` - Add menu item (Restaurant Owner)
- `PUT /api/restaurant/menu/{id}` - Update menu item (Restaurant Owner)
- `DELETE /api/restaurant/menu/{id}` - Delete menu item (Restaurant Owner)

## Database Schema

### Users Table
- `id` (BIGINT, PRIMARY KEY)
- `name` (VARCHAR(255))
- `email` (VARCHAR(255), UNIQUE)
- `password_hash` (VARCHAR(255))
- `role` (ENUM: 'ADMIN', 'RESTAURANT_OWNER', 'CUSTOMER')

### Restaurants Table
- `id` (BIGINT, PRIMARY KEY)
- `user_id` (BIGINT, FOREIGN KEY)
- `name` (VARCHAR(255))
- `address` (VARCHAR(255))

### Menu Items Table
- `id` (BIGINT, PRIMARY KEY)
- `name` (VARCHAR(255))
- `description` (TEXT)
- `price` (DECIMAL(10, 2))
- `restaurant_id` (BIGINT, FOREIGN KEY)
- `stock` (INT)

### Orders Table
- `id` (BIGINT, PRIMARY KEY)
- `customer_id` (BIGINT, FOREIGN KEY)
- `restaurant_id` (BIGINT, FOREIGN KEY)
- `total_price` (DECIMAL(10, 2))
- `status` (ENUM: 'PENDING', 'CONFIRMED', 'READY', 'COMPLETED')
- `delivery_address` (VARCHAR(255))
- `created_at` (TIMESTAMP)

### Order Items Table
- `id` (BIGINT, PRIMARY KEY)
- `order_id` (BIGINT, FOREIGN KEY)
- `menu_item_id` (BIGINT, FOREIGN KEY)
- `quantity` (INT)

## Usage Flow

### For Customers
1. Register/Login to the application
2. Browse restaurants and menu items
3. Add items to cart from a single restaurant
4. Provide delivery address and place order
5. Track order status in order history

### For Restaurant Owners
1. Login with restaurant owner credentials
2. Access dashboard to view incoming orders
3. Update order status (Pending → Confirmed → Ready → Completed)
4. Manage menu items (Add/Edit/Delete)
5. Monitor inventory levels

### For Admins
1. Login with admin credentials
2. Manage user accounts and restaurants
3. Monitor system-wide activities

## Security Features
- JWT-based stateless authentication
- Role-based access control (RBAC)
- Password hashing with BCrypt
- HTTPS communication
- Input validation on both frontend and backend

## Future Enhancements
- Payment gateway integration
- Real-time notifications
- Delivery tracking
- Customer reviews and ratings
- Advanced inventory management
- Mobile app development

## Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License
This project is licensed under the MIT License.