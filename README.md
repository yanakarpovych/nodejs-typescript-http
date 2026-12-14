# Node.js HTTP Poster

A simple social posting application built with Node.js and TypeScript using a custom HTTP framework called Butter.

## Features

- User authentication and logout
- Session-based authentication using cookies
- View and update user profiles
- View existing posts
- Create new posts
- Serve static frontend files
- Custom HTTP framework with middleware and route handling

## Tech Stack

- Node.js
- TypeScript
- HTTP module
- Custom Butter HTTP framework
- HTML, CSS, JavaScript

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

Clone the repository:

```bash
git clone <repository-url>
cd node-http-poster
```

Install dependencies:

```bash
npm install
```

### Run in development mode

```bash
npm run dev
```

The server starts on:

```text
http://localhost:8000
```

### Build

```bash
npm run build
```

### Type checking

```bash
npm run typecheck
```

### Run production build

```bash
npm start
```

## Test Accounts

You can use the following accounts to test authentication:

| Username  | Password |
| --------- | -------- |
| liam23    | string   |
| merit.sky | string   |
| ben.poet  | string   |

## API Endpoints

| Method | Endpoint      | Description                       |
| ------ | ------------- | --------------------------------- |
| POST   | `/api/login`  | Authenticate a user               |
| DELETE | `/api/logout` | Log out the current user          |
| GET    | `/api/user`   | Get the current user's profile    |
| PUT    | `/api/user`   | Update the current user's profile |
| GET    | `/api/posts`  | Get all posts                     |
| POST   | `/api/posts`  | Create a new post                 |