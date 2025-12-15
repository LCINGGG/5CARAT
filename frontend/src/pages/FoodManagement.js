import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './FoodManagement.css';

function FoodManagement() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingFood, setEditingFood] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'main_dish',
    price: '',
    stock: '',
    description: '',
    image: '',
    isAvailable: true
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const categories = [
    { value: 'main_dish', label: 'Main Dish' },
    { value: 'side_dish', label: 'Side Dish' },
    { value: 'drink', label: 'Drink' },
    { value: 'dessert', label: 'Dessert' }
  ];

  useEffect(() => {
    checkAdminAccess();
    fetchFoods();
  }, []);

  const checkAdminAccess = () => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'admin') {
      navigate('/');
      return;
    }

    setUser(parsedUser);
  };

  const fetchFoods = async () => {
    try {
      setLoading(true);
      const userData = JSON.parse(localStorage.getItem('user'));
      const res = await axios.get('/api/foods/admin/all', {
        headers: { 'x-user-data': JSON.stringify(userData) }
      });
      setFoods(res.data);
    } catch (err) {
      console.error('Error fetching foods:', err);
      setError('Failed to load foods');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleEditClick = (food) => {
    setEditingFood(food);
    setFormData({
      name: food.name,
      category: food.category,
      price: food.price.toString(),
      stock: food.stock.toString(),
      description: food.description || '',
      image: food.image || '',
      isAvailable: food.isAvailable
    });
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleDeleteClick = async (foodId) => {
    if (!window.confirm('Are you sure you want to delete this food item?')) return;

    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      await axios.delete(`/api/foods/${foodId}`, {
        headers: { 'x-user-data': JSON.stringify(userData) }
      });

      setSuccess('Food item deleted successfully');
      fetchFoods();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to delete food item');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!formData.name.trim()) {
      setError('Food name is required');
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      setError('Valid price is required');
      return;
    }
    if (!formData.stock || parseInt(formData.stock) < 0) {
      setError('Valid stock quantity is required');
      return;
    }

    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      const headers = {
        'x-user-data': JSON.stringify(userData),
        'Content-Type': 'application/json'
      };

      if (editingFood) {
        const res = await axios.put(`/api/foods/${editingFood._id}`, formData, { headers });
        setSuccess(res.data.message);
      } else {
        const res = await axios.post('/api/foods', formData, { headers });
        setSuccess(res.data.message);
      }

      resetForm();
      fetchFoods();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'main_dish',
      price: '',
      stock: '',
      description: '',
      image: '',
      isAvailable: true
    });
    setEditingFood(null);
    setShowForm(false);
    setError('');
  };

  const toggleAvailability = async (food) => {
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      const updatedFood = { ...food, isAvailable: !food.isAvailable };

      await axios.put(`/api/foods/${food._id}`, updatedFood, {
        headers: { 'x-user-data': JSON.stringify(userData) }
      });

      setSuccess(`Food ${updatedFood.isAvailable ? 'enabled' : 'disabled'}`);
      fetchFoods();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to update availability');
    }
  };

  const formatPrice = (price) => {
    return parseFloat(price).toLocaleString('en-PH', { style: 'currency', currency: 'PHP' });
  };

  const getCategoryLabel = (category) => {
    const cat = categories.find(c => c.value === category);
    return cat ? cat.label : category;
  };

  if (!user) return <div className="loading">Checking permissions...</div>;

  return (
    <div className="food-management-container">
      <nav className="management-nav">
        <button onClick={() => navigate('/admin')} className="back-btn-fm">
          ← Back to Admin Dashboard
        </button>
        <h1 style={{ textAlign: 'center', flex: 1 }}>Food Management</h1>
        <button
          onClick={() => {
            resetForm();
            setShowForm(!showForm);
          }}
          className="add-food-btn"
        >
          {showForm ? 'Cancel' : '+ Add New Food'}
        </button>
      </nav>

      <div className="management-content">
        {error && (
          <div className="alert error">
            {error}
            <button onClick={() => setError('')} className="alert-close">×</button>
          </div>
        )}

        {success && (
          <div className="alert success">
            {success}
            <button onClick={() => setSuccess('')} className="alert-close">×</button>
          </div>
        )}

        {showForm && (
          <div className="food-form-card">
            <h2>{editingFood ? 'Edit Food Item' : 'Add New Food Item'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Food Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Classic Burger"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                  >
                    {categories.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Price (₱) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Stock Quantity *</label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleInputChange}
                    placeholder="0"
                    min="0"
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe the food item..."
                    rows="3"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Image URL (optional)</label>
                  <input
                    type="text"
                    name="image"
                    value={formData.image}
                    onChange={handleInputChange}
                    placeholder="https://example.com/food-image.jpg"
                  />
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="isAvailable"
                      checked={formData.isAvailable}
                      onChange={handleInputChange}
                    />
                    <span>Available for ordering</span>
                  </label>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="submit-btn">
                  {editingFood ? 'Update Food' : 'Add Food'}
                </button>
                <button type="button" onClick={resetForm} className="cancel-btn">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="foods-list-section">
          <div className="section-header">
            <h2>All Food Items ({foods.length})</h2>
            <button onClick={fetchFoods} className="refresh-btn" disabled={loading}>
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {loading ? (
            <div className="loading">Loading foods...</div>
          ) : foods.length === 0 ? (
            <div className="no-items">
              <p>No food items found. Add your first food item!</p>
            </div>
          ) : (
            <div className="foods-table-container">
              <table className="foods-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {foods.map(food => (
                    <tr key={food._id}>
                      <td>
                        <div className="food-cell">
                          <div className="food-avatar">{food.name.charAt(0)}</div>
                          <div className="food-info">
                            <strong>{food.name}</strong>
                            <small>{food.description?.substring(0, 50)}...</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`category-badge ${food.category}`}>
                          {getCategoryLabel(food.category)}
                        </span>
                      </td>
                      <td className="price-cell">{formatPrice(food.price)}</td>
                      <td>
                        <span className={`stock-badge ${food.stock === 0 ? 'out' : food.stock < 10 ? 'low' : 'good'}`}>
                          {food.stock}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => toggleAvailability(food)}
                          className={`status-btn ${food.isAvailable ? 'active' : 'inactive'}`}
                        >
                          {food.isAvailable ? 'Available' : 'Disabled'}
                        </button>
                      </td>
                      <td>{new Date(food.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="action-buttons">
                          <button onClick={() => handleEditClick(food)} className="edit-btn">Edit</button>
                          <button onClick={() => handleDeleteClick(food._id)} className="delete-btn">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FoodManagement;
