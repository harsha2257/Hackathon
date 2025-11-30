// Local Storage Service for Academic Conference Platform

const STORAGE_KEYS = {
  CONFERENCES: 'academic_conferences',
  SUBMISSIONS: 'academic_submissions',
  REVIEWS: 'academic_reviews',
  CURRENT_USER: 'academic_current_user',
};

// Helper functions
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function getFromStorage(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(`Error reading from localStorage (${key}):`, error);
    return [];
  }
}

function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving to localStorage (${key}):`, error);
  }
}

// Conference Operations
export const conferenceService = {
  getAll() {
    return getFromStorage(STORAGE_KEYS.CONFERENCES);
  },

  getById(id) {
    const conferences = this.getAll();
    return conferences.find(conf => conf.id === id);
  },

  create(conference) {
    const newConference = {
      ...conference,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const conferences = this.getAll();
    conferences.push(newConference);
    saveToStorage(STORAGE_KEYS.CONFERENCES, conferences);
    return newConference;
  },

  update(id, updates) {
    const conferences = this.getAll();
    const index = conferences.findIndex(conf => conf.id === id);
    if (index === -1) return null;

    conferences[index] = { ...conferences[index], ...updates };
    saveToStorage(STORAGE_KEYS.CONFERENCES, conferences);
    return conferences[index];
  },

  delete(id) {
    const conferences = this.getAll();
    const filtered = conferences.filter(conf => conf.id !== id);
    if (filtered.length === conferences.length) return false;
    
    saveToStorage(STORAGE_KEYS.CONFERENCES, filtered);
    // Also delete related submissions
    const submissions = submissionService.getAll();
    const filteredSubmissions = submissions.filter(sub => sub.conferenceId !== id);
    saveToStorage(STORAGE_KEYS.SUBMISSIONS, filteredSubmissions);
    return true;
  },

  getUpcoming() {
    return this.getAll().filter(conf => conf.status === 'upcoming');
  },

  getByStatus(status) {
    return this.getAll().filter(conf => conf.status === status);
  },
};

// Submission Operations
export const submissionService = {
  getAll() {
    return getFromStorage(STORAGE_KEYS.SUBMISSIONS);
  },

  getById(id) {
    const submissions = this.getAll();
    return submissions.find(sub => sub.id === id);
  },

  create(submission) {
    const newSubmission = {
      ...submission,
      id: generateId(),
      submittedAt: new Date().toISOString(),
    };
    const submissions = this.getAll();
    submissions.push(newSubmission);
    saveToStorage(STORAGE_KEYS.SUBMISSIONS, submissions);
    return newSubmission;
  },

  update(id, updates) {
    const submissions = this.getAll();
    const index = submissions.findIndex(sub => sub.id === id);
    if (index === -1) return null;

    submissions[index] = { ...submissions[index], ...updates };
    saveToStorage(STORAGE_KEYS.SUBMISSIONS, submissions);
    return submissions[index];
  },

  delete(id) {
    const submissions = this.getAll();
    const filtered = submissions.filter(sub => sub.id !== id);
    if (filtered.length === submissions.length) return false;
    
    saveToStorage(STORAGE_KEYS.SUBMISSIONS, filtered);
    // Also delete related reviews
    const reviews = reviewService.getAll();
    const filteredReviews = reviews.filter(rev => rev.submissionId !== id);
    saveToStorage(STORAGE_KEYS.REVIEWS, filteredReviews);
    return true;
  },

  getByConference(conferenceId) {
    return this.getAll().filter(sub => sub.conferenceId === conferenceId);
  },

  getByEmail(email) {
    return this.getAll().filter(sub => sub.submitterEmail === email);
  },

  getByStatus(status) {
    return this.getAll().filter(sub => sub.status === status);
  },
};

// Review Operations
export const reviewService = {
  getAll() {
    return getFromStorage(STORAGE_KEYS.REVIEWS);
  },

  getById(id) {
    const reviews = this.getAll();
    return reviews.find(rev => rev.id === id);
  },

  create(review) {
    const newReview = {
      ...review,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const reviews = this.getAll();
    reviews.push(newReview);
    saveToStorage(STORAGE_KEYS.REVIEWS, reviews);
    return newReview;
  },

  update(id, updates) {
    const reviews = this.getAll();
    const index = reviews.findIndex(rev => rev.id === id);
    if (index === -1) return null;

    reviews[index] = { ...reviews[index], ...updates };
    saveToStorage(STORAGE_KEYS.REVIEWS, reviews);
    return reviews[index];
  },

  delete(id) {
    const reviews = this.getAll();
    const filtered = reviews.filter(rev => rev.id !== id);
    if (filtered.length === reviews.length) return false;
    
    saveToStorage(STORAGE_KEYS.REVIEWS, filtered);
    return true;
  },

  getBySubmission(submissionId) {
    return this.getAll().filter(rev => rev.submissionId === submissionId);
  },

  getByReviewer(reviewerEmail) {
    return this.getAll().filter(rev => rev.reviewerEmail === reviewerEmail);
  },
};

// User Operations
export const userService = {
  getCurrentUser() {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || 'user@example.com';
  },

  setCurrentUser(email) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, email);
  },
};

// File Upload Helper
export const fileService = {
  async convertToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  downloadFile(base64Data, fileName) {
    const link = document.createElement('a');
    link.href = base64Data;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};

// Initialize with sample data if empty
export function initializeSampleData() {
  const conferences = conferenceService.getAll();
  
  if (conferences.length === 0) {
    // Create sample conferences
    conferenceService.create({
      title: 'International Conference on Artificial Intelligence 2025',
      description: 'Premier conference for AI research and applications',
      startDate: '2025-09-15',
      endDate: '2025-09-18',
      location: 'San Francisco, CA',
      submissionDeadline: '2025-06-30',
      tracks: ['Machine Learning', 'Natural Language Processing', 'Computer Vision', 'Robotics'],
      status: 'upcoming',
    });

    conferenceService.create({
      title: 'Data Science Summit 2025',
      description: 'Leading conference on data science and analytics',
      startDate: '2025-10-20',
      endDate: '2025-10-22',
      location: 'New York, NY',
      submissionDeadline: '2025-07-15',
      tracks: ['Big Data', 'Analytics', 'Visualization', 'Data Engineering'],
      status: 'upcoming',
    });

    conferenceService.create({
      title: 'Software Engineering Conference 2025',
      description: 'Conference focused on modern software development practices',
      startDate: '2025-11-10',
      endDate: '2025-11-12',
      location: 'Austin, TX',
      submissionDeadline: '2025-08-01',
      tracks: ['Software Architecture', 'DevOps', 'Cloud Computing', 'Agile Methods'],
      status: 'upcoming',
    });
  }
}
