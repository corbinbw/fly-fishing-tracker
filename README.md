# 🎣 Fly Fishing Tracker

A simple, clean ticket management system for tracking fly fishing business development tasks.

## Features

- **Clean Kanban Board** - Drag & drop tickets between To Do, In Progress, and Done
- **Outdoor-themed UI** - Forest greens and calm colors perfect for outdoor businesses
- **Simple Ticket Management** - Create, edit, delete tickets with comments
- **Customer Validation Focus** - Perfect for tracking outreach to fly shops and influencers
- **Multi-user Support** - PM and DEV roles with API key authentication
- **File-based Database** - No external database needed, uses JSON with atomic writes

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Seed with example data:**
   ```bash
   npm run seed
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Open the Kanban board:**
   - Visit: `http://localhost:3000/ui`
   - API Keys: `corbin` (PM) or `brendon` (DEV)

## Example Tickets Included

- Reach out to 5 key Utah fly shops
- Connect with Utah fly fishing personalities on Instagram  
- Capture insights from customer conversations

## API Endpoints

- `POST /tickets` - Create ticket
- `GET /tickets` - List tickets (supports filtering)
- `PATCH /tickets/:id` - Update ticket
- `POST /tickets/:id/comments` - Add comment
- `DELETE /tickets` - Empty trash

## Deployment

### Railway (Recommended)
1. Connect your GitHub repo to Railway
2. Set environment variables: `PM_API_KEY`, `DEV_API_KEY`, `PORT`
3. Deploy automatically

### Render
1. Connect repo to Render
2. Set build command: `npm install`
3. Set start command: `npm start`
4. Add environment variables

### Manual Server
```bash
git clone <your-repo>
cd fish
npm install
npm run seed
PM_API_KEY=corbin DEV_API_KEY=brendon npm start
```

## Environment Variables

```env
PM_API_KEY=your_pm_key
DEV_API_KEY=your_dev_key  
PORT=3000
```

## Tech Stack

- **Backend**: Node.js, Express
- **Database**: File-based JSON with atomic writes
- **Frontend**: Vanilla HTML/CSS/JavaScript
- **Authentication**: API key based
- **Hosting**: Railway, Render, or any Node.js host