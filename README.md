# Real-Time-Chat-app
# 💬 Real-Time Chat Application

A real-time messaging application built using the **MERN Stack (MongoDB, Express.js, React.js, Node.js)** and **Socket.IO**. Users can register, log in, search for other users, and exchange messages instantly.

## 🚀 Features

- User Registration and Login
- JWT Authentication
- Password Hashing using bcryptjs
- Real-Time Messaging using Socket.IO
- One-to-One Chat
- User Search
- Online and Offline User Status
- Profile Image Upload
- Typing Indicator
- Message Read Receipts
- Message History
- Responsive Chat Interface

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Axios
- Socket.IO Client
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Socket.IO
- JSON Web Token (JWT)
- bcryptjs
- Multer

## 📁 Project Structure

```text
Real-Time-Chat-app/
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── sockets/
│   ├── uploads/
│   ├── .env
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Real-Time-Chat-app.git
```

### 2. Navigate to the Project

```bash
cd Real-Time-Chat-app
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/realtime_chat
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Start the backend server:

```bash
node server.js
```

Backend runs at:

`http://localhost:5000`

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 🔐 Authentication

- Users can create an account and log in.
- Passwords are securely hashed using bcryptjs.
- JWT tokens are used to authenticate protected API routes.

## ⚡ Real-Time Communication

Socket.IO enables instant communication between users.

- New messages are delivered in real time.
- Typing indicators show when another user is typing.
- Online status indicates active users.
- Read receipts indicate when messages have been read.

## 📸 Screenshots

Add your application screenshots here.

Example:

```markdown
![Login Page](screenshots/login.png)
![Chat Page](screenshots/chat.png)
```

## 🔮 Future Improvements

- Group Chat
- Voice and Video Calling
- Message Editing and Deletion
- Emoji Picker
- File and Image Sharing
- Message Notifications

## 👩‍💻 Developer

**Kohila**

Aspiring MERN Stack Developer

Skills: React.js | Node.js | Express.js | MongoDB | JavaScript | Python

## 📄 License

This project is created for learning and educational purposes.
