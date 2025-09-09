require('dotenv').config();
const express = require('express');
const path = require('path');
const database = require('./lib/database');
const { authenticate } = require('./lib/auth');
const { validateStatusTransition, validateTicketData, validatePartnerData } = require('./lib/workflow');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

app.post('/tickets', authenticate, async (req, res) => {
  try {
    validateTicketData(req.body);
    const ticket = await database.createTicket({
      ...req.body,
      reporter: req.user.role
    });
    res.status(201).json(ticket);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/tickets', authenticate, async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      assignee: req.query.assignee,
      type: req.query.type,
      label: req.query.label
    };
    
    const pagination = {
      offset: parseInt(req.query.offset) || 0,
      limit: parseInt(req.query.limit) || 50
    };
    
    const result = await database.getTickets(filters, pagination);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/tickets/:id', authenticate, (req, res) => {
  try {
    const ticket = database.getTicketById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/tickets/:id', authenticate, async (req, res) => {
  try {
    const ticket = database.getTicketById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    
    validateTicketData(req.body);
    
    if (req.body.status) {
      validateStatusTransition(ticket.status, req.body.status);
    }
    
    const updatedTicket = await database.updateTicket(
      req.params.id, 
      req.body, 
      req.user.role
    );
    
    res.json(updatedTicket);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/tickets/:id/comments', authenticate, async (req, res) => {
  try {
    if (!req.body.body) {
      return res.status(400).json({ error: 'Comment body is required' });
    }
    
    const comment = await database.addComment(
      req.params.id,
      req.body.body,
      req.user.role
    );
    
    res.status(201).json(comment);
  } catch (error) {
    if (error.message === 'Ticket not found') {
      res.status(404).json({ error: error.message });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

app.delete('/tickets/:id', authenticate, async (req, res) => {
  try {
    const deleted = await database.deleteTicket(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    res.json({ message: 'Ticket permanently deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/tickets', authenticate, async (req, res) => {
  try {
    const count = await database.emptyTrash();
    res.json({ message: `Permanently deleted ${count} tickets from trash` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/partners', authenticate, async (req, res) => {
  try {
    validatePartnerData(req.body);
    const partner = await database.createPartner(req.body);
    res.status(201).json(partner);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/partners', authenticate, (req, res) => {
  try {
    const partners = database.getPartners();
    res.json({ partners });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/partners/:id', authenticate, async (req, res) => {
  try {
    validatePartnerData(req.body);
    const partner = await database.updatePartner(req.params.id, req.body);
    res.json(partner);
  } catch (error) {
    if (error.message === 'Partner not found') {
      res.status(404).json({ error: error.message });
    } else {
      res.status(400).json({ error: error.message });
    }
  }
});

app.get('/ui', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'kanban.html'));
});

app.get('/', (req, res) => {
  res.json({
    message: 'Fly Fishing Ticketing System API',
    endpoints: {
      'POST /tickets': 'Create ticket',
      'GET /tickets': 'List tickets (supports filters)',
      'GET /tickets/:id': 'Get ticket',
      'PATCH /tickets/:id': 'Update ticket',
      'POST /tickets/:id/comments': 'Add comment',
      'POST /partners': 'Create partner',
      'GET /partners': 'List partners',
      'PATCH /partners/:id': 'Update partner',
      'GET /ui': 'Kanban board interface'
    },
    auth: 'Include x-api-key header'
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Kanban UI available at http://localhost:${PORT}/ui`);
});