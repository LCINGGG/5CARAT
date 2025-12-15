import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Menu.css';

function Menu() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [foods, setFoods] = useState([]);
  const [filteredFoods, setFilteredFoods] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);

  const categories = [
    { id: 'all', name: 'All Items' },
    { id: 'main_dish', name: 'Main Dishes' },
    { id: 'side_dish', name: 'Side Dishes' },
    { id: 'drink', name: 'Drinks' },
    { id: 'dessert', name: 'Desserts' },
  ];

  useEffect(() => {
    checkUser();
    fetchFoods();
  }, []);

  useEffect(() => {
    filterFoods();
  }, [selectedCategory, foods]);

  const checkUser = () => {
    const userData = localStorage.getItem('user');
    if (userData) setUser(JSON.parse(userData));
  };

  const fetchFoods = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/foods');
      setFoods(res.data);
    } catch (err) {
      console.error('Error fetching foods:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterFoods = () => {
    if (selectedCategory === 'all') setFilteredFoods(foods);
    else setFilteredFoods(foods.filter(f => f.category === selectedCategory));
  };

  const addToCart = (food) => {
    if (food.stock === 0) return alert(`${food.name} is out of stock!`);

    setCart(prev => {
      const existing = prev.find(item => item.foodId === food._id);
      if (existing) {
        if (existing.quantity >= food.stock) {
          alert(`Only ${food.stock} ${food.name}(s) available!`);
          return prev;
        }
        return prev.map(item =>
          item.foodId === food._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [...prev, {
          foodId: food._id,
          name: food.name,
          price: food.price,
          quantity: 1,
          image: food.image,
          maxStock: food.stock,
        }];
      }
    });
  };

  const removeFromCart = (foodId) => {
    setCart(prev => prev.filter(item => item.foodId !== foodId));
  };

  const updateQuantity = (foodId, qty) => {
    if (qty < 1) return removeFromCart(foodId);

    const food = foods.find(f => f._id === foodId);
    if (qty > food.stock) return alert(`Only ${food.stock} ${food.name}(s) available!`);

    setCart(prev =>
      prev.map(item => item.foodId === foodId ? { ...item, quantity: qty } : item)
    );
  };

  const getCartTotal = () => cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleCheckout = () => {
    if (!user) return navigate('/login', { state: { from: 'menu' } });
    if (!cart.length) return alert('Your cart is empty!');
    navigate('/checkout', { state: { cart } });
  };

  const formatPrice = (price) => `₱${price.toFixed(2)}`;

  const getCategoryName = (id) => categories.find(c => c.id === id)?.name || id;

  return (
    <div className="menu-container">
      {/* Header */}
      <header className="menu-header">
        <div className="header-content">
          <h1>Andy's and Caturra's Menu</h1>
          <div className="header-actions">
            <button onClick={() => navigate('/')} className="back-btn-menu">← Back to Home</button>
            <button onClick={() => setShowCart(!showCart)} className="cart-btn">
              🛒 Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
            </button>
          </div>
        </div>

        {/* Category Filters */}
        <div className="category-filters">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`category-btn ${selectedCategory === cat.id ? 'active' : ''}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </header>

      <div className="menu-content">
        {/* Cart Sidebar */}
        {showCart && (
          <div className="cart-sidebar">
            <div className="cart-header">
              <h3>Your Order</h3>
              <button onClick={() => setShowCart(false)} className="close-cart">×</button>
            </div>

            <div className="cart-items">
              {cart.length === 0 ? (
                <p className="empty-cart">Your cart is empty</p>
              ) : cart.map(item => (
                <div key={item.foodId} className="cart-item">
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <p>{formatPrice(item.price)} each</p>
                  </div>
                  <div className="cart-item-controls">
                    <button onClick={() => updateQuantity(item.foodId, item.quantity - 1)} className="qty-btn">-</button>
                    <span className="item-qty">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.foodId, item.quantity + 1)} 
                      className="qty-btn"
                      disabled={item.quantity >= item.maxStock}
                    >+</button>
                    <button onClick={() => removeFromCart(item.foodId)} className="remove-btn">×</button>
                  </div>
                  <div className="cart-item-total">{formatPrice(item.price * item.quantity)}</div>
                </div>
              ))}
            </div>

            {cart.length > 0 && (
              <div className="cart-footer">
                <div className="cart-total">
                  <span>Total:</span>
                  <strong>{formatPrice(getCartTotal())}</strong>
                </div>
                <button onClick={handleCheckout} className="checkout-btn">Proceed to Checkout</button>
              </div>
            )}
          </div>
        )}

        {/* Food Grid */}
        <div className={`food-grid ${showCart ? 'with-cart' : ''}`}>
          {loading ? (
            <div className="loading">Loading menu...</div>
          ) : filteredFoods.length === 0 ? (
            <div className="no-items">
              <p>No items found in this category</p>
              <button onClick={() => setSelectedCategory('all')} className="view-all-btn">View All Items</button>
            </div>
          ) : filteredFoods.map(food => (
            <div key={food._id} className="food-card">
              <div className="food-image">
                {food.image ? <img src={food.image} alt={food.name} /> : <div className="image-placeholder">{food.name.charAt(0)}</div>}
                {food.stock === 0 && <div className="out-of-stock">Out of Stock</div>}
              </div>
              <div className="food-info-menu">
                <div className="food-header">
                  <h3>{food.name}</h3>
                  <span className="food-price">{formatPrice(food.price)}</span>
                </div>
                <div className="food-category">{getCategoryName(food.category)}</div>
                <p className="food-description">{food.description || 'No description available'}</p>
                <div className="food-stock">
                  {food.stock > 0 ? <span className="in-stock">In Stock: {food.stock}</span> : <span className="out-of-stock-text">Out of Stock</span>}
                </div>
                <button
                  onClick={() => addToCart(food)}
                  className={`add-to-cart-btn ${food.stock === 0 ? 'disabled' : ''}`}
                  disabled={food.stock === 0}
                >
                  {food.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Menu;
