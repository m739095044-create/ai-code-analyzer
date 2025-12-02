# AI Code Analyzer 🚀

An intelligent, AI-powered platform for analyzing and reviewing code. Get instant feedback on security vulnerabilities, performance issues, and code quality with advanced machine learning.

![AI Code Analyzer](https://img.shields.io/badge/AI-Powered-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)
![React](https://img.shields.io/badge/React-19-61dafb)

## ✨ Features

### 🎯 Core Capabilities

- **Multi-Language Support**: Analyze code in Python, JavaScript, TypeScript, Java, C++, Go, Rust, PHP, C#, and Ruby
- **Real-Time Analysis**: Get instant AI-powered feedback on your code
- **Security Detection**: Identify vulnerabilities like SQL Injection, XSS, and other security risks
- **Performance Insights**: Receive recommendations to optimize code performance
- **Quality Metrics**: Comprehensive scoring system (0-100) with detailed explanations
- **Code Complexity Analysis**: Understand your code's complexity level and maintainability

### 📊 Advanced Features

- **Interactive Code Editor**: Monaco Editor with syntax highlighting for all supported languages
- **Visual Analytics**: Beautiful charts and statistics showing your coding patterns
- **Analysis History**: Track all your code reviews with version comparison
- **Export Reports**: Download analysis results in Markdown or JSON format
- **Personal Dashboard**: View usage statistics and recent analyses at a glance
- **Customizable Settings**: Configure default language, quality thresholds, and more

### 🔒 Security & Authentication

- Built-in user authentication and authorization
- Secure session management
- Role-based access control (User/Admin)

## 🛠️ Technology Stack

### Frontend
- **React 19** - Modern UI library
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Utility-first styling
- **Monaco Editor** - Professional code editor
- **Recharts** - Data visualization
- **shadcn/ui** - Beautiful UI components
- **tRPC** - End-to-end type safety

### Backend
- **Express 4** - Web framework
- **tRPC 11** - Type-safe API layer
- **Drizzle ORM** - Type-safe database queries
- **MySQL/TiDB** - Relational database
- **AI/LLM Integration** - Advanced code analysis

## 🚀 Getting Started

### Prerequisites

- Node.js 22+
- pnpm 10+
- MySQL database

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/ai_code_analyzer.git
cd ai_code_analyzer
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
```bash
# Database connection
DATABASE_URL=mysql://user:password@host:port/database

# Authentication (provided by Manus platform)
JWT_SECRET=your-secret
OAUTH_SERVER_URL=oauth-server-url
```

4. Run database migrations:
```bash
pnpm db:push
```

5. Start the development server:
```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

## 📖 Usage

### Analyzing Code

1. Navigate to the **Analyze Code** page
2. Select your programming language from the dropdown
3. Enter a descriptive title for your analysis
4. Paste or type your code in the editor
5. Click **Analyze Code** to get instant AI feedback

### Understanding Results

The analysis provides:

- **Quality Score**: Overall code quality rating (0-100)
- **Security Issues**: Critical vulnerabilities with severity levels and recommendations
- **Performance Issues**: Optimization opportunities with impact assessment
- **Code Quality Issues**: Best practices and maintainability suggestions
- **Strengths**: Positive aspects of your code
- **Recommendations**: Actionable improvement suggestions
- **Complexity Analysis**: Code complexity level and details

### Exporting Reports

From the analysis detail page, you can export reports in two formats:

- **Markdown (.md)**: Human-readable format with full analysis details
- **JSON (.json)**: Machine-readable format for integration with other tools

## 🧪 Testing

Run the test suite:

```bash
pnpm test
```

Run type checking:

```bash
pnpm check
```

## 📁 Project Structure

```
ai_code_analyzer/
├── client/                 # Frontend application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── lib/           # Utilities and tRPC client
│   │   └── App.tsx        # Main application component
│   └── public/            # Static assets
├── server/                # Backend application
│   ├── routers.ts         # tRPC API routes
│   ├── db.ts              # Database queries
│   ├── codeAnalyzer.ts    # AI analysis logic
│   └── _core/             # Core server infrastructure
├── drizzle/               # Database schema and migrations
│   └── schema.ts          # Database tables definition
└── shared/                # Shared types and constants
```

## 🎨 Key Components

### Code Editor
Professional code editor with:
- Syntax highlighting for 10+ languages
- Line numbers and minimap
- Auto-completion
- Read-only mode for viewing analyzed code

### Dashboard
Comprehensive analytics showing:
- Total analyses performed
- Average quality score
- Security and performance issue counts
- Language distribution charts
- Recent analysis history

### Analysis Detail
Detailed view of each analysis including:
- Source code with syntax highlighting
- Categorized issues (Security, Performance, Quality)
- Severity badges and line numbers
- Export functionality

## 🔐 Security Features

The analyzer detects common vulnerabilities:

- SQL Injection
- Cross-Site Scripting (XSS)
- Insecure dependencies
- Authentication issues
- Data exposure risks
- And more...

## 🎯 Performance Optimization

The analyzer identifies:

- Inefficient algorithms
- Memory leaks
- Unnecessary computations
- Database query optimization
- Resource management issues

## 📊 Code Quality Checks

The analyzer evaluates:

- Code readability
- Maintainability
- Best practices adherence
- Naming conventions
- Code organization
- Documentation quality

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with [Manus](https://manus.im) - AI-powered development platform
- UI components from [shadcn/ui](https://ui.shadcn.com)
- Code editor powered by [Monaco Editor](https://microsoft.github.io/monaco-editor/)
- Charts by [Recharts](https://recharts.org)

## 📧 Support

For support, please open an issue in the GitHub repository or contact the maintainers.

---

**Made with ❤️ using AI and modern web technologies**
