# 💰 Expense Splitter - Roommate Expense Manager

A full-stack web application to split expenses among roommates or groups. Built with Java 21, Spring Boot, MySQL, and React.js with Tailwind CSS.

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.5-green)
![MySQL](https://img.shields.io/badge/MySQL-8-blue)
![React](https://img.shields.io/badge/React-18-blue)
![Vite](https://img.shields.io/badge/Vite-5-yellow)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-cyan)

---

## 📋 Features

1. **User Registration & Login** - Secure authentication with JWT
2. **JWT-based Authentication** - Stateless token-based auth
3. **Create Roommate Groups** - Create groups with unique invite codes
4. **Join Groups via Invite Code** - Join existing groups
5. **View Group Members** - See all members in a group
6. **Add, Edit & Delete Expenses** - Manage shared expenses
7. **Equal Expense Splitting** - Automatically split equally among members
8. **View Total Group Expenses** - See group spending summary
9. **Calculate Who Owes Whom** - Compute net balances per member
10. **Settlement Suggestions** - Greedy algorithm to minimize transactions
11. **Dashboard** - Total expenses, my payments, amount owed, recent expenses

---

## 🛠 Tech Stack

### Backend
- Java 21
- Spring Boot 3.3.5
- Spring Web
- Spring Data JPA
- Spring Security
- JWT (JSON Web Token)
- BCrypt Password Encryption
- MySQL 8
- Maven

### Frontend
- React.js 18
- Vite
- React Router DOM
- Axios
- Tailwind CSS
- Lucide React

---

## 📁 Project Structure

```
expense-splitter/
├── backend/                          # Spring Boot application
│   ├── pom.xml                       # Maven dependencies
│   └── src/
│       └── main/
│           ├── java/com/expensesplitter/
│           │   ├── ExpenseSplitterApplication.java
│           │   ├── config/           # Security config
│           │   ├── controller/       # REST controllers (Auth, Group, Expense, Balance)
│           │   ├── dto/              # Request/Response DTOs
│           │   ├── entity/           # JPA entities (User, Group, GroupMember, Expense, ExpenseSplit)
│           │   ├── filter/           # JWT auth filter
│           │   ├── repository/       # JpaRepository interfaces
│           │   └── service/          # Business logic services
│           └── resources/
│               └── application.properties
└── frontend/                         # React application
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── index.css
        ├── api.js                    # Axios instance with JWT interceptor
        ├── App.jsx                   # Routes
        ├── context/
        │   └── AuthContext.jsx       # Auth state management
        ├── components/
        │   ├── Navbar.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx
            ├── Groups.jsx
            ├── GroupDetails.jsx
            ├── AddExpense.jsx
            └── BalanceSheet.jsx
```

---

## 🗄 Database Setup (MySQL 8)

1. Install MySQL 8 and start the service.
2. Create the database:

```sql
CREATE DATABASE expense_splitter CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

3. Configure the backend credentials through environment variables rather than committing them:

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
$env:JWT_SECRET = "a-random-secret-at-least-32-characters-long"
```

---

## 🚀 How to Run the Project

### Prerequisites
- **Java 21** (`java -version`)
- **Maven** (`mvn -version`)
- **MySQL 8** running on `localhost:3306`
- **Node.js** & **npm** (`node -v`, `npm -v`)

---

### Step 1: Run the Backend

Open a terminal in the `backend` folder:

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
$env:JWT_SECRET = "a-random-secret-at-least-32-characters-long"
cd backend
mvn org.springframework.boot:spring-boot-maven-plugin:3.3.5:run
```

Backend will start at: **http://localhost:8080**

> ⚠️ If port 8080 is already in use, find the process and kill it:
> ```powershell
> netstat -ano | findstr :8080
> taskkill /PID <PID> /F
> ```

---

### Step 2: Run the Frontend

Open a **new terminal** in the `frontend` folder:

```powershell
cd frontend
npm install
npm run dev
```

Frontend will start at: **http://localhost:5173**

---

### Step 3: Test the Application

1. Open **http://localhost:5173** in your browser
2. **Register** a new user (e.g., Rahul, rahul@test.com, password123)
3. **Login** — you'll be redirected to the Dashboard
4. **Create a group** (e.g., "Roommates") — note the invite code shown
5. **Register a second user** (e.g., Amit) and login
6. **Join the group** using the invite code from step 4
7. **Add an expense** — e.g., Rahul pays ₹1200, split equally among 3 members
8. **Go to Balance Sheet** — see who owes whom and settlement suggestions
9. **Check Dashboard** — view total expenses, my payments, and balances

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login & get JWT token | ❌ |

### Groups
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/groups` | Create group | ✅ |
| POST | `/api/groups/join` | Join group by invite code | ✅ |
| GET | `/api/groups/user/{userId}` | Get user's groups | ✅ |
| GET | `/api/groups/{groupId}/members` | Get group members | ✅ |
| GET | `/api/groups/{groupId}` | Get group details | ✅ |

### Expenses
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/expenses` | Add expense (equal split) | ✅ |
| GET | `/api/expenses/group/{groupId}` | Get group expenses | ✅ |
| GET | `/api/expenses/{expenseId}` | Get expense by ID | ✅ |
| GET | `/api/expenses/{expenseId}/splits` | Get expense splits | ✅ |
| PUT | `/api/expenses/{expenseId}` | Update expense | ✅ |
| DELETE | `/api/expenses/{expenseId}` | Delete expense | ✅ |

### Balances
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/balances/user/{userId}/group/{groupId}` | User balance in group | ✅ |
| GET | `/api/balances/settlement/{groupId}` | Settlement suggestions | ✅ |
| GET | `/api/balances/total/{groupId}` | Total group expenses | ✅ |

---

## 🧮 Expense Calculation Example

Three roommates: Rahul, Amit, Mahesh

| Person | Pays |
|--------|------|
| Rahul | ₹1200 |
| Amit | ₹600 |
| Mahesh | ₹0 |

**Total:** ₹1800  
**Equal share:** ₹600 per person

**Balances:**
- Rahul: +₹600 (others owe him)
- Amit: ₹0 (settled)
- Mahesh: -₹600 (owes money)

**Settlement:** Mahesh pays Rahul ₹600

---

## 📸 Screenshots

Add screenshots of your running app here:

```
- Login page
- Register page  
- Dashboard
- Groups list
- Group details
- Add expense
- Balance sheet
```

---

## 🎯 Interview Talking Points

If demonstrating this project:

1. **Architecture**: Layered architecture — Controller → Service → Repository → Entity
2. **Security**: JWT stateless authentication, BCrypt password hashing
3. **Data**: BigDecimal for monetary calculations (avoids floating-point errors)
4. **Algorithm**: Greedy settlement algorithm minimizes number of transactions
5. **Frontend**: React + Vite + Tailwind, Axios with JWT interceptor, protected routes
6. **Database**: MySQL 8 with Spring Data JPA, Hibernate auto-schema generation

---

## 📄 License

MIT License — feel free to use this project for learning and interviews.

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

**Built by an MCA Fresher** 🎓 | Ready for GitHub & Interviews 🚀
