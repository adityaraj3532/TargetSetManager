# 🎯 TargetSet – Task & Target Management App

TargetSet is a productivity and time management application designed to help users organize daily tasks, set achievable targets, plan future activities, and track their progress.

The application supports offline access, personalized daily targets, cloud storage, and collaborative task management.

## 🚀 Live Application

- [Online Application](https://targetset-planner-ar3532.leafymonk16.chatgpt.site)
- [Install Offline App](https://targetset-planner-ar3532.leafymonk16.chatgpt.site/offline)
- [Download Offline Version](https://targetset-planner-ar3532.leafymonk16.chatgpt.site/download)

The hosted application requires authorized site access.

## ✨ Features

### 📋 Task Management
- Create, edit, and delete tasks
- Set start and end dates
- Schedule start and end times
- Mark tasks as completed
- Filter completed and pending tasks
- Search tasks by name
- Organize tasks by category

### 🎯 Target Management
- Set daily completion targets
- Repeat targets every day
- Customize targets for individual weekdays
- Set date-specific targets
- Track completion percentages
- Monitor progress using a circular progress indicator

### 📅 Planning and Scheduling
- Interactive weekly calendar
- Plan upcoming tasks
- Write daily planning notes
- Add preparation notes to individual tasks
- Schedule tasks across multiple dates
- Track completion independently for each date

### 👥 Collaboration
- Private personal planner
- Shared planner with a friend
- Single-use invitation codes
- Cloud-based data synchronization
- Revoke sharing access anytime

### 📱 Offline Support
- Installable Progressive Web App (PWA)
- Offline task management
- Local data storage
- Backup and restore using JSON files
- Responsive desktop and mobile design

## 🛠️ Technology Stack

| Technology | Purpose |
|------------|---------|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend logic and functionality |
| Node.js | Development server and build tools |
| Cloudflare Workers | Hosted backend |
| Cloudflare D1 | SQL database |
| LocalStorage | Offline data persistence |
| Service Workers | Offline accessibility and caching |
| Web App Manifest | PWA installation |
| Git & GitHub | Version control |

## 📂 Project Structure

```text
TargetSetManager/
│
├── src/
│   ├── app.js              # Task and target management
│   ├── storage.js          # Storage, sharing and synchronization
│   ├── ui.js               # UI helpers and date formatting
│   └── styles.css          # Application styling
│
├── drizzle/
│   └── 0001.sql            # Database schema
│
├── index.html              # Main application interface
├── server.mjs              # Node.js development server
├── worker.mjs              # Backend API
├── build.mjs               # Application build script
├── sw.js                   # Service worker
├── manifest.webmanifest    # PWA configuration
├── icon192.png             # Application icon
├── icon512.png             # Application icon
├── test.mjs                # Database tests
├── test-build.mjs          # Build tests
├── package.json            # Project configuration
├── package-lock.json       # Dependency lock file
└── README.md               # Documentation
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js 24 or higher
- npm
- Git
- Modern web browser

### 1. Clone the Repository

```bash
git clone -b feature/daily-planner https://github.com/adityaraj3532/TargetSetManager.git
```

### 2. Navigate to the Project

```bash
cd TargetSetManager
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open the Application

Visit http://localhost:3000 in your browser.

## 💻 Available Commands

| Command | Description |
|---------|-------------|
| `npm install` | Install project dependencies |
| `npm run dev` | Start the development server |
| `npm start` | Start the local application |
| `npm run build` | Generate application build files |
| `npm test` | Run database and build tests |

## 📲 Install as an Application

### Windows

1. Open the offline application in Chrome or Edge.
2. Wait for the Ready offline message.
3. Click Install app.
4. Confirm installation.
5. Launch TargetSet from the Start menu.

### Android

1. Open the offline application in Chrome.
2. Tap the three-dot menu.
3. Select Add to Home screen or Install app.
4. Confirm installation.

### iOS

1. Open the offline application in Safari.
2. Tap the Share button.
3. Select Add to Home Screen.
4. Tap Add.

## 📊 Example Use Case

A student preparing for technical interviews can schedule the following daily activities.

| Task | Start Time | End Time | Category |
|------|------------|----------|----------|
| Morning Workout | 6:00 AM | 7:00 AM | Health |
| LeetCode Practice | 9:00 AM | 10:00 AM | Study |
| Web Development | 11:00 AM | 1:00 PM | Study |
| Project Development | 3:00 PM | 5:00 PM | Work |
| Revision | 8:00 PM | 9:00 PM | Study |

If the daily target is five tasks and four are completed, the application displays 80% progress.

## 🔐 Data Storage and Privacy

- Personal cloud planners require authentication.
- Shared planners use invitation-based access.
- Offline data is stored locally in the user's browser.
- Users can download and restore JSON backups.
- Offline and cloud planners maintain separate data.
- Cloud synchronization and collaboration require internet access.

The local development server runs the browser-based planner.
Hosted backend functionality requires a configured Cloudflare D1
database and trusted authentication gateway.

## 🧪 Testing

Run the automated tests using:

```bash
npm test
```

The tests cover:

- Database operations
- Planner access control
- Invitation code functionality
- Sharing permissions
- Concurrent update conflict handling
- Application build validation

## 🔮 Future Enhancements

- [ ] Push notifications and task reminders
- [ ] Dark mode
- [ ] Pomodoro focus timer
- [ ] Weekly and monthly productivity reports
- [ ] Habit and streak tracking
- [ ] Task priority levels
- [ ] Google Calendar integration
- [ ] Automatic offline-to-cloud synchronization
- [ ] AI-powered task recommendations
- [ ] Native Android and Windows applications

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your changes.
5. Open a pull request.

## 👨‍💻 Author

**Aditya Raj**

- GitHub: [@adityaraj3532](https://github.com/adityaraj3532)
- Repository: [TargetSetManager](https://github.com/adityaraj3532/TargetSetManager)

---

⭐ If you find this project useful, consider giving it a star!

**Plan your day. Set your targets. Achieve your goals.**