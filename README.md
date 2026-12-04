# NEXT GENERATIONS
## Fashion E-Commerce Website

### 1. Project Overview
Next Generations is a full-stack fashion e-commerce website developed to provide customers with an online shopping experience. Customers can explore clothing, shoes, watches, and accessories, manage their shopping cart, place orders, and track their purchases.

The project also includes an admin panel for managing products, categories, customers, orders, and contact messages.

### 2. Technologies Used
**Frontend**
- HTML5
- CSS3
- JavaScript
- Font Awesome

**Backend**
- Node.js
- Express.js
- REST APIs

**Database**
- MySQL

### 3. Main Features

**Customer Features**
- User registration and login
- Logout and password reset
- Browse products and categories
- Product search
- Shopping cart
- Wishlist
- Checkout
- Cash on Delivery and demo online payment option
- Order confirmation
- Order history
- Order tracking
- Customer profile management
- Contact form
- FAQ
- Terms and Conditions
- Privacy Policy

**Admin Features**
- Admin dashboard
- Add, update, and delete products
- Manage categories
- View and manage orders
- Manage customer accounts
- View and delete contact messages

### 4. Project Folder Structure

```text
Next-Generations-Project/
│
├── frontend/
│   ├── css/
│   ├── js/
│   ├── images/
│   ├── pages/
│   └── index.html
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── database/
│   │   └── schema.sql
│   ├── middleware/
│   ├── routes/
│   ├── scripts/
│   │   ├── createAdmin.js
│   │   └── seedProducts.js
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── PDF/
│
└── README.md
```

### 5. Requirements
- Node.js
- npm
- MySQL Server
- Web browser
- Code editor (Visual Studio Code recommended)

### 6. Installation and Setup

**Step 1: Open the Project**

Open the project folder in Visual Studio Code.

**Step 2: Set Up the Database**

Open MySQL Workbench and execute:

`backend/database/schema.sql`

This creates the `next_generations` database and its required tables.

**Step 3: Configure Environment Variables**

Inside the backend folder, create a `.env` file using `.env.example` as a reference.

Configure the required database credentials and other environment variables.

**Step 4: Install Dependencies**

Open the terminal inside the backend folder and execute:

```bash
npm install
```

**Step 5: Create Admin Account**

Run the following command if an admin account has not already been created:

```bash
node scripts/createAdmin.js
```

**Step 6: Insert Sample Products**

Run:

```bash
node scripts/seedProducts.js
```

**Step 7: Start the Backend Server**

Run:

```bash
npm start
```

The backend server runs locally at:

`http://localhost:3000`

**Step 8: Open the Website**

Open the frontend using the local server setup configured for the project.

### 7. Payment Information
The website supports Cash on Delivery and a demo online payment option. No real online payment processing is integrated.

### 8. Project Objective
The objective of this project is to demonstrate practical skills in frontend development, backend development, REST API integration, database management, authentication, and e-commerce functionality.

### 9. Developer
**Project Name:** Next Generations  
**Project Type:** Full-Stack Fashion E-Commerce Website  
**Technologies:** HTML, CSS, JavaScript, Node.js, Express.js, MySQL
