const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DB_FILE = path.join(__dirname, '../data/db.json');
const DATA_DIR = path.join(__dirname, '../data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const initialData = {
  tickets: [
    {
      id: uuidv4(),
      title: "Find 5 paying anglers",
      description: "Research and identify 5 potential customers who are serious about fly fishing and willing to pay for guided experiences or premium spots",
      type: "customer",
      status: "Backlog",
      priority: "High",
      assignee: null,
      reporter: "PM",
      labels: ["customer-acquisition", "research"],
      due_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      links: [],
      customer_id: null,
      comments: [],
      audit_log: [{
        at: new Date().toISOString(),
        actor: "PM",
        change: "created ticket"
      }],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: uuidv4(),
      title: "Pitch 3 fly shops",
      description: "Develop partnership proposals and pitch to 3 local fly shops for referrals and collaborative marketing opportunities",
      type: "product",
      status: "In_Progress",
      priority: "High",
      assignee: "PM",
      reporter: "PM",
      labels: ["partnerships", "business-development"],
      due_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      links: [],
      customer_id: null,
      comments: [{
        id: uuidv4(),
        author: "PM",
        body: "Started reaching out to Mountain River Outfitters",
        created_at: new Date().toISOString()
      }],
      audit_log: [
        {
          at: new Date().toISOString(),
          actor: "PM",
          change: "created ticket"
        },
        {
          at: new Date().toISOString(),
          actor: "PM",
          change: "status: Backlog → In_Progress, assignee:  → PM"
        }
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: uuidv4(),
      title: "MVP: spot picker UI",
      description: "Build minimal viable product for the spot selection interface - users should be able to browse available fishing spots, see basic info, and make selections",
      type: "product",
      status: "Review",
      priority: "High",
      assignee: "DEV",
      reporter: "PM",
      labels: ["mvp", "ui", "core-feature"],
      due_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      links: ["https://github.com/example/fishing-app"],
      customer_id: null,
      comments: [
        {
          id: uuidv4(),
          author: "DEV",
          body: "Initial wireframes completed, working on responsive design",
          created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: uuidv4(),
          author: "DEV",
          body: "Ready for review - deployed to staging",
          created_at: new Date().toISOString()
        }
      ],
      audit_log: [
        {
          at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          actor: "PM",
          change: "created ticket"
        },
        {
          at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          actor: "PM",
          change: "status: Backlog → In_Progress, assignee:  → DEV"
        },
        {
          at: new Date().toISOString(),
          actor: "DEV",
          change: "status: In_Progress → Review"
        }
      ],
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: uuidv4(),
      title: "Fix mobile responsiveness bug",
      description: "Spot picker UI breaks on mobile devices - buttons are too small and map doesn't scale properly",
      type: "bug",
      status: "Blocked",
      priority: "Med",
      assignee: "DEV",
      reporter: "PM",
      labels: ["mobile", "ui", "bug"],
      due_at: null,
      links: [],
      customer_id: null,
      comments: [{
        id: uuidv4(),
        author: "DEV",
        body: "Blocked on device testing - need access to more mobile devices",
        created_at: new Date().toISOString()
      }],
      audit_log: [
        {
          at: new Date().toISOString(),
          actor: "PM",
          change: "created ticket"
        },
        {
          at: new Date().toISOString(),
          actor: "DEV",
          change: "status: Backlog → Blocked"
        }
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ],
  partners: [
    {
      id: uuidv4(),
      name: "Mountain River Outfitters",
      type: "fly_shop",
      status: "Contacted",
      contact_info: {
        email: "info@mountainriver.com",
        phone: "(555) 123-4567",
        address: "123 River St, Fly Town, CO"
      },
      notes: "Established shop, good reputation. Owner seemed interested in partnership.",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: uuidv4(),
      name: "Trout & About Fly Shop",
      type: "fly_shop",
      status: "Lead",
      contact_info: {
        email: "hello@troutandabout.com",
        phone: "(555) 987-6543"
      },
      notes: "Found through local fishing forums. High engagement on social media.",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: uuidv4(),
      name: "Rocky Mountain Flies",
      type: "fly_shop",
      status: "Meeting",
      contact_info: {
        email: "contact@rockymountainflies.com",
        phone: "(555) 456-7890",
        address: "456 Alpine Way, Mountain View, CO"
      },
      notes: "Meeting scheduled for next week. They carry premium gear and cater to serious anglers.",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ]
};

if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
  console.log('Database seeded with initial data');
  console.log(`Created ${initialData.tickets.length} tickets and ${initialData.partners.length} partners`);
} else {
  console.log('Database already exists, skipping seed');
}