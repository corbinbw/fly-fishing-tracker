const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DB_FILE = path.join(__dirname, '../data/db.json');
const DB_TMP = path.join(__dirname, '../data/db.tmp');

class Database {
  constructor() {
    this.writeQueue = Promise.resolve();
    this.data = { tickets: [], partners: [] };
    this.initializeDatabase();
  }

  initializeDatabase() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const content = fs.readFileSync(DB_FILE, 'utf8');
        this.data = JSON.parse(content);
      } else {
        this.writeDatabase();
      }
    } catch (error) {
      console.error('Database initialization error:', error);
      this.data = { tickets: [], partners: [] };
    }
  }

  async writeDatabase() {
    return new Promise((resolve, reject) => {
      this.writeQueue = this.writeQueue.then(async () => {
        try {
          await fs.promises.writeFile(DB_TMP, JSON.stringify(this.data, null, 2));
          await fs.promises.rename(DB_TMP, DB_FILE);
          resolve();
        } catch (error) {
          reject(error);
        }
      });
      return this.writeQueue;
    });
  }

  async createTicket(ticketData) {
    const ticket = {
      id: uuidv4(),
      title: ticketData.title || '',
      description: ticketData.description || '',
      type: ticketData.type || 'customer',
      status: 'Backlog',
      priority: ticketData.priority || 'Med',
      assignee: ticketData.assignee || null,
      reporter: ticketData.reporter || null,
      labels: ticketData.labels || [],
      due_at: ticketData.due_at || null,
      links: ticketData.links || [],
      customer_id: ticketData.customer_id || null,
      comments: [],
      audit_log: [{
        at: new Date().toISOString(),
        actor: ticketData.reporter || 'system',
        change: 'created ticket'
      }],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.data.tickets.push(ticket);
    await this.writeDatabase();
    return ticket;
  }

  async getTickets(filters = {}, pagination = {}) {
    let tickets = [...this.data.tickets];

    if (filters.status) {
      tickets = tickets.filter(t => t.status === filters.status);
    }
    if (filters.assignee) {
      tickets = tickets.filter(t => t.assignee === filters.assignee);
    }
    if (filters.type) {
      tickets = tickets.filter(t => t.type === filters.type);
    }
    if (filters.label) {
      tickets = tickets.filter(t => t.labels.includes(filters.label));
    }

    const offset = pagination.offset || 0;
    const limit = pagination.limit || 50;
    
    return {
      tickets: tickets.slice(offset, offset + limit),
      total: tickets.length,
      offset,
      limit
    };
  }

  getTicketById(id) {
    return this.data.tickets.find(t => t.id === id);
  }

  async updateTicket(id, updates, actor = 'system') {
    const ticketIndex = this.data.tickets.findIndex(t => t.id === id);
    if (ticketIndex === -1) {
      throw new Error('Ticket not found');
    }

    const ticket = this.data.tickets[ticketIndex];
    const changes = [];

    Object.keys(updates).forEach(key => {
      if (key !== 'updated_at' && key !== 'audit_log' && updates[key] !== ticket[key]) {
        changes.push(`${key}: ${ticket[key]} → ${updates[key]}`);
        ticket[key] = updates[key];
      }
    });

    if (changes.length > 0) {
      ticket.updated_at = new Date().toISOString();
      ticket.audit_log.push({
        at: ticket.updated_at,
        actor,
        change: changes.join(', ')
      });
    }

    await this.writeDatabase();
    return ticket;
  }

  async addComment(ticketId, comment, actor = 'system') {
    const ticket = this.getTicketById(ticketId);
    if (!ticket) {
      throw new Error('Ticket not found');
    }

    const newComment = {
      id: uuidv4(),
      author: actor,
      body: comment,
      created_at: new Date().toISOString()
    };

    ticket.comments.push(newComment);
    ticket.updated_at = new Date().toISOString();
    ticket.audit_log.push({
      at: ticket.updated_at,
      actor,
      change: 'added comment'
    });

    await this.writeDatabase();
    return newComment;
  }

  async createPartner(partnerData) {
    const partner = {
      id: uuidv4(),
      name: partnerData.name || '',
      type: 'fly_shop',
      status: 'Lead',
      contact_info: partnerData.contact_info || {},
      notes: partnerData.notes || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.data.partners.push(partner);
    await this.writeDatabase();
    return partner;
  }

  getPartners() {
    return this.data.partners;
  }

  getPartnerById(id) {
    return this.data.partners.find(p => p.id === id);
  }

  async updatePartner(id, updates) {
    const partnerIndex = this.data.partners.findIndex(p => p.id === id);
    if (partnerIndex === -1) {
      throw new Error('Partner not found');
    }

    const partner = this.data.partners[partnerIndex];
    Object.assign(partner, updates, { updated_at: new Date().toISOString() });

    await this.writeDatabase();
    return partner;
  }

  async deleteTicket(id) {
    const ticketIndex = this.data.tickets.findIndex(t => t.id === id);
    if (ticketIndex === -1) {
      return false;
    }

    this.data.tickets.splice(ticketIndex, 1);
    await this.writeDatabase();
    return true;
  }

  async emptyTrash() {
    const deletedTickets = this.data.tickets.filter(t => t.status === 'Deleted');
    const count = deletedTickets.length;
    
    this.data.tickets = this.data.tickets.filter(t => t.status !== 'Deleted');
    await this.writeDatabase();
    
    return count;
  }
}

module.exports = new Database();