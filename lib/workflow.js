const VALID_STATUSES = ['Backlog', 'In_Progress', 'Blocked', 'Review', 'Done', 'Closed', 'Deleted'];
const VALID_TYPES = ['customer', 'product', 'bug', 'ops'];
const VALID_PRIORITIES = ['Low', 'Med', 'High'];
const VALID_PARTNER_STATUSES = ['Lead', 'Contacted', 'Meeting', 'Closed_Won', 'Closed_Lost'];

const STATUS_TRANSITIONS = {
  'Backlog': ['In_Progress', 'Deleted'],
  'In_Progress': ['Backlog', 'Blocked', 'Review', 'Done', 'Closed', 'Deleted'],
  'Blocked': ['Backlog', 'In_Progress', 'Deleted'],
  'Review': ['Backlog', 'In_Progress', 'Done', 'Closed', 'Deleted'],
  'Done': ['Review', 'Closed', 'Deleted'],
  'Closed': ['Review', 'Done', 'Deleted'],
  'Deleted': []
};

function validateStatusTransition(currentStatus, newStatus) {
  if (!VALID_STATUSES.includes(newStatus)) {
    throw new Error(`Invalid status: ${newStatus}`);
  }
  
  if (currentStatus === newStatus) {
    return true;
  }
  
  const allowedTransitions = STATUS_TRANSITIONS[currentStatus] || [];
  if (!allowedTransitions.includes(newStatus)) {
    throw new Error(`Invalid status transition from ${currentStatus} to ${newStatus}`);
  }
  
  return true;
}

function validateTicketData(data) {
  if (data.type && !VALID_TYPES.includes(data.type)) {
    throw new Error(`Invalid type: ${data.type}`);
  }
  
  if (data.priority && !VALID_PRIORITIES.includes(data.priority)) {
    throw new Error(`Invalid priority: ${data.priority}`);
  }
  
  if (data.status && !VALID_STATUSES.includes(data.status)) {
    throw new Error(`Invalid status: ${data.status}`);
  }
  
  if (data.due_at && isNaN(new Date(data.due_at))) {
    throw new Error('Invalid due_at date format');
  }
  
  return true;
}

function validatePartnerData(data) {
  if (data.status && !VALID_PARTNER_STATUSES.includes(data.status)) {
    throw new Error(`Invalid partner status: ${data.status}`);
  }
  
  return true;
}

module.exports = {
  validateStatusTransition,
  validateTicketData,
  validatePartnerData,
  VALID_STATUSES,
  VALID_TYPES,
  VALID_PRIORITIES,
  VALID_PARTNER_STATUSES
};