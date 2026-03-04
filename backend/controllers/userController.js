const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_FILE = path.join(__dirname, '../data/users.json');

// Вспомогательная функция для чтения данных
const readUsers = async () => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // Если файл не существует или пустой, возвращаем пустой массив
    return [];
  }
};

// Вспомогательная функция для записи данных
const writeUsers = async (users) => {
  await fs.writeFile(DATA_FILE, JSON.stringify(users, null, 2));
};

// @desc    Get all users
// @route   GET /api/users
const getUsers = async (req, res) => {
  try {
    const users = await readUsers();
    // Сортируем по дате создания (новые сначала)
    users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    const users = await readUsers();
    const user = users.find(u => u.id === req.params.id);
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        error: 'User not found' 
      });
    }
    
    res.status(200).json(user);
  } catch (error) {
    res.status(400).json({ 
      success: false,
      error: error.message 
    });
  }
};

// @desc    Create a user
// @route   POST /api/users
const createUser = async (req, res) => {
  try {
    const { name, email, age } = req.body;
    
    // Валидация
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        error: 'Name and email are required'
      });
    }
    
    // Проверка email
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid email'
      });
    }
    
    const users = await readUsers();
    
    // Проверка на дубликат email
    const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Email already exists'
      });
    }
    
    const newUser = {
      id: uuidv4(),
      name,
      email: email.toLowerCase(),
      age: age ? Number(age) : null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    users.push(newUser);
    await writeUsers(users);
    
    res.status(201).json({
      success: true,
      data: newUser
    });
  } catch (error) {
    res.status(400).json({ 
      success: false,
      error: error.message 
    });
  }
};

// @desc    Update a user
// @route   PUT /api/users/:id
const updateUser = async (req, res) => {
  try {
    const { name, email, age } = req.body;
    const users = await readUsers();
    const index = users.findIndex(u => u.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ 
        success: false,
        error: 'User not found' 
      });
    }
    
    // Проверка email если он изменяется
    if (email && email !== users[index].email) {
      const emailRegex = /^\S+@\S+\.\S+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          error: 'Please enter a valid email'
        });
      }
      
      const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.id !== req.params.id);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'Email already exists'
        });
      }
    }
    
    users[index] = {
      ...users[index],
      name: name || users[index].name,
      email: email ? email.toLowerCase() : users[index].email,
      age: age !== undefined ? Number(age) : users[index].age,
      updatedAt: new Date().toISOString()
    };
    
    await writeUsers(users);
    
    res.status(200).json({
      success: true,
      data: users[index]
    });
  } catch (error) {
    res.status(400).json({ 
      success: false,
      error: error.message 
    });
  }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
const deleteUser = async (req, res) => {
  try {
    const users = await readUsers();
    const filteredUsers = users.filter(u => u.id !== req.params.id);
    
    if (filteredUsers.length === users.length) {
      return res.status(404).json({ 
        success: false,
        error: 'User not found' 
      });
    }
    
    await writeUsers(filteredUsers);
    
    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(400).json({ 
      success: false,
      error: error.message 
    });
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};