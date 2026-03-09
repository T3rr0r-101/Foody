# Food Ordering App - Complete Setup Guide

## Prerequisites
1. **Java 17 or higher** - Download from [Oracle](https://www.oracle.com/java/technologies/downloads/)
2. **Node.js 16 or higher** - Download from [nodejs.org](https://nodejs.org/)
3. **MySQL 8.x** - Download from [MySQL](https://dev.mysql.com/downloads/mysql/)
4. **Maven 3.6+** - Usually comes with Java IDE or download separately

## Database Setup

### Step 1: Install and Start MySQL
1. Install MySQL Server
2. Start MySQL service
3. Open MySQL Command Line or MySQL Workbench

### Step 2: Create Database
```sql
CREATE DATABASE food_app;
USE food_app;
```

### Step 3: Create MySQL User (Optional)
```sql
-- If you want to use different credentials
CREATE USER 'foodapp'@'localhost' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON food_app.* TO 'foodapp'@'localhost';
FLUSH PRIVILEGES;
```

## Quick Start (Recommended)

### Option 1: Using Batch Files (Windows)
1. **Start Backend**: Double-click `start-backend.bat`
2. **Start Frontend**: Double-click `start-frontend.bat`

### Option 2: Manual Setup

#### Backend Setup
1. Open terminal/command prompt
2. Navigate to backend directory:
   ```bash
   cd Backend/Backend
   ```
3. Install dependencies:
   ```bash
   mvn clean install
   ```
4. Run the application:
   ```bash
   mvn spring-boot:run
   ```
5. Backend will start on `http://localhost:8080`

#### Frontend Setup
1. Open new terminal/command prompt
2. Navigate to frontend directory:
   ```bash
   cd frontend/frontend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start development server:
   ```bash
   npm start
   ```
5. Frontend will start on `http://localhost:3000`

## Demo Accounts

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

## Testing the Application

### 1. Customer Flow
1. Go to `http://localhost:3000`
2. Click "Register" or use demo customer account
3. Browse restaurants and menu items
4. Add items to cart from a single restaurant
5. Place order with delivery address
6. Check order history

### 2. Restaurant Owner Flow
1. Login with restaurant owner account
2. Go to Dashboard
3. View incoming orders
4. Update order status
5. Manage menu items (Add/Edit/Delete)

### 3. Admin Flow
1. Login with admin account
2. Access admin features (if implemented)

## Troubleshooting

### Common Issues

#### Backend Issues
- **Port 8080 already in use**: Kill the process or change port in `application.properties`
- **Database connection failed**: Check MySQL service and credentials
- **Maven build failed**: Ensure Java 17+ is installed and JAVA_HOME is set

#### Frontend Issues
- **Port 3000 already in use**: The app will ask to use a different port
- **npm install failed**: Try deleting `node_modules` and `package-lock.json`, then run `npm install` again
- **API calls failing**: Ensure backend is running on port 8080

#### Database Issues
- **Access denied**: Check MySQL username/password in `application.properties`
- **Database doesn't exist**: Create the database manually: `CREATE DATABASE food_app;`

### Configuration Files

#### Backend Configuration
File: `Backend/Backend/src/main/resources/application.properties`
```properties
# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/food_app?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=vikram@sql

# Change these if needed
server.port=8080
```

#### Frontend Configuration
The frontend is configured to connect to `http://localhost:8080` for API calls. If you change the backend port, update the API URLs in the React components.

## Features Implemented

### ✅ Authentication & Authorization
- JWT-based authentication
- Role-based access control (Customer, Restaurant Owner, Admin)
- Secure password hashing

### ✅ Customer Features
- User registration and login
- Browse restaurants and menu items
- Search functionality
- Shopping cart management
- Order placement and tracking
- Order history

### ✅ Restaurant Owner Features
- Restaurant dashboard
- Order management with status updates
- Menu management (CRUD operations)
- Inventory tracking

### ✅ Technical Features
- RESTful API design
- Responsive UI design
- Error handling and validation
- Professional UI with animations
- Loading states and user feedback

## API Endpoints

### Public Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Customer registration
- `GET /api/restaurants` - Get all restaurants
- `GET /api/menu` - Get all menu items
- `GET /api/menu/search?keyword={keyword}` - Search menu items

### Protected Endpoints
- `POST /api/orders` - Place order
- `GET /api/orders/my` - Get customer orders
- `GET /api/orders/restaurant` - Get restaurant orders
- `PUT /api/orders/{id}/status` - Update order status
- `GET /api/restaurant/menu` - Get restaurant menu
- `POST /api/restaurant/menu` - Add menu item
- `PUT /api/restaurant/menu/{id}` - Update menu item
- `DELETE /api/restaurant/menu/{id}` - Delete menu item

## Support

If you encounter any issues:
1. Check this troubleshooting guide
2. Verify all prerequisites are installed
3. Check console logs for error messages
4. Ensure all services are running on correct ports

## Next Steps

After successful setup, you can:
1. Customize the UI design
2. Add more features like payment integration
3. Implement real-time notifications
4. Add customer reviews and ratings
5. Deploy to production environment