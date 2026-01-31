// Mock API utility for simulating backend calls
// Replace these endpoints with real ones when backend is ready

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Mock user database
const mockUsers = JSON.parse(localStorage.getItem('mockUsers') || '[]');

// Mock menu data
export const mockMenuItems = [
  {
    id: 1,
    name: "The Sovereign Classic",
    category: "mains",
    description: "Premium Wagyu beef, aged cheddar, caramelized onions, truffle aioli, on a brioche bun.",
    price: 28.99,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80",
    featured: true,
  },
  {
    id: 2,
    name: "Truffle Royale",
    category: "mains",
    description: "Black Angus patty, foie gras, black truffle shavings, arugula, gold-dusted bun.",
    price: 42.99,
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&q=80",
    featured: true,
  },
  {
    id: 3,
    name: "Lobster & Beef Fusion",
    category: "mains",
    description: "Maine lobster tail, Kobe beef, saffron aioli, microgreens, toasted sourdough.",
    price: 54.99,
    image: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=600&q=80",
    featured: true,
  },
  {
    id: 4,
    name: "Caesar Salad Supreme",
    category: "starters",
    description: "Romaine hearts, parmesan crisps, garlic croutons, house-made dressing.",
    price: 14.99,
    image: "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=600&q=80",
    featured: false,
  },
  {
    id: 5,
    name: "Foie Gras Appetizer",
    category: "starters",
    description: "Pan-seared foie gras, fig compote, brioche toast, balsamic reduction.",
    price: 24.99,
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&q=80",
    featured: false,
  },
  {
    id: 6,
    name: "Gilded Truffle Fries",
    category: "sides",
    description: "Hand-cut potatoes, white truffle oil, parmesan, fresh herbs, 24K gold flakes.",
    price: 16.99,
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&q=80",
    featured: false,
  },
  {
    id: 7,
    name: "Caviar Mac & Cheese",
    category: "sides",
    description: "Three artisan cheeses, Osetra caviar, truffle breadcrumbs, chive oil.",
    price: 24.99,
    image: "https://images.unsplash.com/photo-1476124369491-c4b7f7e0f417?w=600&q=80",
    featured: false,
  },
  {
    id: 8,
    name: "Midnight Shake",
    category: "drinks",
    description: "Belgian dark chocolate, Tahitian vanilla bean, whipped cream, edible gold.",
    price: 12.99,
    image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&q=80",
    featured: false,
  },
  {
    id: 9,
    name: "Golden Latte",
    category: "drinks",
    description: "Espresso, steamed milk, 24K gold dust, honey drizzle.",
    price: 8.99,
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80",
    featured: false,
  },
  {
    id: 10,
    name: "Molten Chocolate Decadence",
    category: "desserts",
    description: "Warm chocolate lava cake, vanilla bean ice cream, raspberry coulis.",
    price: 16.99,
    image: "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=600&q=80",
    featured: false,
  },
  {
    id: 11,
    name: "Crème Brûlée Trio",
    category: "desserts",
    description: "Classic vanilla, lavender honey, and espresso flavors.",
    price: 14.99,
    image: "https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc?w=600&q=80",
    featured: false,
  },
];

// Simple hash function for password security (frontend simulation of bcrypt)
// In production, use bcrypt on the backend
const hashPassword = async (password) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'steakz_salt_2025');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

const comparePasswords = async (plainPassword, hashedPassword) => {
  // Guard against undefined/null inputs to avoid runtime errors
  if (!plainPassword || !hashedPassword) return false;
  const hash = await hashPassword(plainPassword);
  return hash === hashedPassword;
};

// Mock API: Login
export const mockLogin = async (email, password) => {
  await delay(1000); // Simulate network delay
  
  try {
    // Validate required fields safely
    if (!email || !password) {
      console.error('Login failed: Missing email or password');
      throw new Error('Email and password are required');
    }

    const users = JSON.parse(localStorage.getItem('mockUsers') || '[]');
    
    // Normalize and case-insensitive email search (safe)
    const normalizedEmail = (email ? email.toLowerCase() : '');
    const user = users.find(u => (u.email ? u.email.toLowerCase() : '') === normalizedEmail);
    
    if (!user) {
      console.error('Login failed: Email not found -', email);
      throw new Error('Invalid email or password');
    }
    
    // Compare passwords securely
  const isPasswordValid = await comparePasswords(password, user.password);
    
    if (!isPasswordValid) {
      console.error('Login failed: Invalid password for email -', email);
      throw new Error('Invalid email or password');
    }
    
    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;
    
    console.log('Login successful for user:', userWithoutPassword.email);
    return { success: true, user: userWithoutPassword };
  } catch (error) {
    console.error('Login error:', error.message);
    throw error;
  }
};

// Mock API: Signup
export const mockSignup = async (userData) => {
  await delay(1000);
  
  try {
    const email = userData?.email;
    const password = userData?.password;
    const name = userData?.name;

    // Validate required fields safely
    if (!email || !password) {
      console.error('Signup failed: Missing email or password');
      throw new Error('Email and password are required');
    }

    const normalizedEmail = (email ? email.toLowerCase() : '');
    const users = JSON.parse(localStorage.getItem('mockUsers') || '[]');
    
    // Case-insensitive email check (safe)
    const existingUser = users.find(u => (u.email ? u.email.toLowerCase() : '') === normalizedEmail);
    
    if (existingUser) {
      console.error('Signup failed: Email already exists -', userData.email);
      throw new Error('Email already exists');
    }
    
    // Hash password before storing
    const hashedPassword = await hashPassword(password);
    
    const newUser = {
      id: `USER-${Date.now()}`,
      name: name,
      email: normalizedEmail, // Store email in lowercase
      password: hashedPassword,
      role: 'CUSTOMER',
      createdAt: new Date().toISOString(),
    };
    
    users.push(newUser);
    localStorage.setItem('mockUsers', JSON.stringify(users));
    
    // Remove password from response
    const { password: _, ...userWithoutPassword } = newUser;
    
    console.log('Signup successful for user:', userWithoutPassword.email);
    return { success: true, user: userWithoutPassword };
  } catch (error) {
    console.error('Signup error:', error.message);
    throw error;
  }
};

// Mock API: Get Menu
export const mockGetMenu = async (category = null) => {
  await delay(500);
  
  if (category) {
    return mockMenuItems.filter(item => item.category === category);
  }
  
  return mockMenuItems;
};

// Mock API: Create Reservation
export const mockCreateReservation = async (reservationData) => {
  await delay(800);
  
  const reservations = JSON.parse(localStorage.getItem('mockReservations') || '[]');
  
  const newReservation = {
    id: Date.now(),
    ...reservationData,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };
  
  reservations.push(newReservation);
  localStorage.setItem('mockReservations', JSON.stringify(reservations));
  
  return { success: true, reservation: newReservation };
};

// Mock API: Create Order
export const mockCreateOrder = async (cart, total) => {
  await delay(1000);
  
  const orders = JSON.parse(localStorage.getItem('mockOrders') || '[]');
  const user = JSON.parse(localStorage.getItem('steakzUser') || '{}');
  
  const newOrder = {
    id: `ORD-${Date.now()}`,
    userId: user.id || user.email,
    userName: user.name || user.email,
    items: cart,
    total: total,
    status: 'pending',
    date: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  orders.push(newOrder);
  localStorage.setItem('mockOrders', JSON.stringify(orders));
  
  // Simulate automatic status progression
  setTimeout(() => {
    updateOrderStatus(newOrder.id, 'preparing');
  }, 5000);
  
  return { success: true, order: newOrder };
};

// Mock API: Get Orders by User ID
export const mockGetOrders = async (userId = null) => {
  await delay(500);
  
  const orders = JSON.parse(localStorage.getItem('mockOrders') || '[]');
  
  if (userId) {
    return orders.filter(order => order.userId === userId).sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );
  }
  
  return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

// Mock API: Get Single Order by ID
export const mockGetOrderById = async (orderId) => {
  await delay(300);
  
  const orders = JSON.parse(localStorage.getItem('mockOrders') || '[]');
  const order = orders.find(o => o.id === orderId);
  
  if (!order) {
    throw new Error('Order not found');
  }
  
  return order;
};

// Mock API: Update Order Status (for staff/admin)
export const updateOrderStatus = (orderId, newStatus) => {
  const orders = JSON.parse(localStorage.getItem('mockOrders') || '[]');
  const orderIndex = orders.findIndex(o => o.id === orderId);
  
  if (orderIndex !== -1) {
    orders[orderIndex].status = newStatus;
    orders[orderIndex].updatedAt = new Date().toISOString();
    localStorage.setItem('mockOrders', JSON.stringify(orders));
    
    // Dispatch custom event for real-time updates
    window.dispatchEvent(new CustomEvent('orderStatusUpdated', { 
      detail: { orderId, status: newStatus } 
    }));
    
    // Auto-progress to next status (simulate kitchen workflow)
    if (newStatus === 'preparing') {
      setTimeout(() => updateOrderStatus(orderId, 'ready'), 10000);
    } else if (newStatus === 'ready') {
      setTimeout(() => updateOrderStatus(orderId, 'delivering'), 8000);
    } else if (newStatus === 'delivering') {
      setTimeout(() => updateOrderStatus(orderId, 'completed'), 12000);
    }
  }
};

// Mock API: Submit Feedback
export const mockSubmitFeedback = async (feedbackData) => {
  await delay(800);
  
  const feedback = JSON.parse(localStorage.getItem('mockFeedback') || '[]');
  
  const newFeedback = {
    id: Date.now(),
    ...feedbackData,
    createdAt: new Date().toISOString(),
  };
  
  feedback.push(newFeedback);
  localStorage.setItem('mockFeedback', JSON.stringify(feedback));
  
  return { success: true, feedback: newFeedback };
};

// Mock API: Check Availability
export const mockCheckAvailability = async (date, time) => {
  await delay(600);
  
  // Simple availability logic - randomly available
  const isAvailable = Math.random() > 0.3;
  
  return { available: isAvailable };
};
