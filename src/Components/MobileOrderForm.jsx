import React, { useState, useEffect, useRef } from 'react';
import './MobileOrderForm.css';
import { Button, MenuItem, IconButton } from '@mui/material';
import { Delete } from "@mui/icons-material"  
import { createOrder, createAndConductOrder } from '../api/api';


export function MobileOrderForm() {
  const [formData, setFormData] = useState({
    token: '',
    phone: '',
    selectedAccount: null,
    selectedOrganization: null,
    selectedWarehouse: null,
    selectedPriceType: null,
    selectedProducts: []
  });

  const [dropdowns, setDropdowns] = useState({
    accounts: false,
    organizations: false,
    warehouses: false,
    priceTypes: false,
    products: false
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const dropdownRefs = useRef({});


  useEffect(() => {
    const handleClickOutside = (event) => {
      Object.keys(dropdownRefs.current).forEach(key => {
        if (dropdownRefs.current[key] && !dropdownRefs.current[key].contains(event.target)) {
          setDropdowns(prev => ({ ...prev, [key]: false }));
        }
      });
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);


  const accounts = [
    { id: 1, name: 'Счет 1', number: 'ACC001' },
    { id: 2, name: 'Счет 2', number: 'ACC002' },
    { id: 3, name: 'Счет 3', number: 'ACC003' }
  ];

  const organizations = [
    { id: 1, name: 'Организация 1'},
    { id: 2, name: 'Организация 2'},
    { id: 3, name: 'Организация 3'}
  ];

  const warehouses = [
    { id: 1, name: 'Склад 1'},
    { id: 2, name: 'Склад 2'},
    { id: 3, name: 'Склад 3'}
  ];

  const priceTypes = [
    { id: 1, name: 'Розничная цена' },
    { id: 2, name: 'Оптовая цена' },
    { id: 3, name: 'Специальная цена'}
  ];

  const products = [
    { id: 1, name: 'Товар 1', price: 100, quantity: 10 },
    { id: 2, name: 'Товар 2', price: 200, quantity: 5 },
    { id: 3, name: 'Товар 3', price: 150, quantity: 8 },
    { id: 4, name: 'Товар 4', price: 300, quantity: 3 }
  ];

  const toggleDropdown = (dropdownName) => {
    if (formData.token && auth===true) {
    setDropdowns(prev => ({ ...prev, [dropdownName]: !prev[dropdownName] }));
    }
  };

  const selectItem = (type, item) => {
    setFormData(prev => ({ ...prev, [type]: item }));
    setDropdowns(false);
    setError(null)
    setSuccess(null)
  };

  const addProduct = (product) => {
    setError(null)
    setSuccess(null)
    setFormData(prev => {
      const existingProductIndex = prev.selectedProducts.findIndex(p => p.id === product.id);
      
      if (existingProductIndex !== -1) {

        const currentQuantity = prev.selectedProducts[existingProductIndex].orderQuantity;
        if (currentQuantity >= product.quantity) {

          return prev;
        }
        
        const updatedProducts = [...prev.selectedProducts];
        updatedProducts[existingProductIndex] = {
          ...updatedProducts[existingProductIndex],
          orderQuantity: updatedProducts[existingProductIndex].orderQuantity + 1
        };
        return {
          ...prev,
          selectedProducts: updatedProducts
        };
      } else {

        if (product.quantity > 0) {
          return {
            ...prev,
            selectedProducts: [...prev.selectedProducts, { ...product, orderQuantity: 1 }]
          };
        }
        return prev;
      }
    });
  };

  const removeProduct = (productId) => {
    setFormData(prev => ({
      ...prev,
      selectedProducts: prev.selectedProducts.filter(p => p.id !== productId)
    }));
  };

  const updateProductQuantity = (productId, quantity) => {
    setFormData(prev => ({
      ...prev,
      selectedProducts: prev.selectedProducts.map(p => {
        if (p.id === productId) {

          const originalProduct = products.find(prod => prod.id === productId);
          const maxQuantity = originalProduct ? originalProduct.quantity : 0;

          const limitedQuantity = Math.min(Math.max(quantity, 1), maxQuantity);
          return { ...p, orderQuantity: limitedQuantity };
        }
        return p;
      })
    }));
  };
  const isFormValid = () => {
    return (
      formData.token !== "" &&
      formData.phone !== "" &&
      formData.selectedAccount !== null &&
      formData.selectedOrganization !== null &&
      formData.selectedWarehouse !== null &&
      formData.selectedPriceType !== null &&
      formData.selectedProducts.length > 0
    )
  }
  const handleCreateOrder = async () => {
    if (isFormValid()) {
      const result = await createOrder(formData);
      setError(null)
      setSuccess('Заказ успешно создан!');
      console.log('Order created:', result);
    }
    else {
      setError('Необходимо заполнить все поля и выбрать не менее одного товара')
    }
  };

  const handleCreateAndConduct = async () => {
      if (isFormValid()){
      const result = await createAndConductOrder(formData);
      setError(null)
      setSuccess('Заказ успешно создан и проведен!');
      console.log('Order created and conducted:', result);
      }
      else {
        setError('Необходимо заполнить все поля и выбрать не менее одного товара')
      }
    }


  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const [auth, setAuth] = useState(false);
  const authToken = () => {
    if (formData.token) {
    setAuth(true);
    }
  };
  const onPhoneChange = (e) => {
    setFormData(prev => ({ ...prev, phone: e.target.value }))
    setError(null)
    setSuccess(null)
  }
  const logOut = () => {
    setAuth(false)
    setFormData({
    token: '',
    phone: '',
    selectedAccount: null,
    selectedOrganization: null,
    selectedWarehouse: null,
    selectedPriceType: null,
    selectedProducts: []
    })
  }

  return (
    <div className="mobile-order-form">
      <div className="form-header">
        <h1>Мобильная форма заказа</h1>
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        {success && (
          <div className="success-message">
            {success}
          </div>
        )}
      </div>

      <div className="form-layout">

        <div className="form-sidebar">
          <div className="form-group">
            <label>Токен авторизации</label>
              <input
                type="text"
                placeholder="Введите токен"
                value={formData.token}
                onChange={(e) => setFormData(prev => ({ ...prev, token: e.target.value }))}
              />
              <div className="btn-auth">
              <Button variant="contained"  onClick={authToken}>Авторизация</Button>
              <Button variant="contained"  onClick={logOut}>Выйти</Button>
              </div>
          </div>

          <div className="form-group">
            <label>Номер телефона</label>
            <div className="phone-input-group">
              <input
                type="tel"
                placeholder="+7 (___) ___-__-__"
                value={formData.phone}
                onChange={onPhoneChange}
              />
              <Button variant="contained" className="search-btn">
                Поиск
              </Button>
            </div>
          </div>
          <div className="form-group">
            <label>Счет</label>
            <div className="dropdown-container" ref={el => dropdownRefs.current.accounts = el}>
              <div className="select-field" onClick={() => toggleDropdown('accounts')}>
                {formData.selectedAccount ? formData.selectedAccount.name : 'Выберите счет'}
                <span className={`arrow ${dropdowns.accounts ? 'open' : ''}`}>▼</span>
              </div>
              {dropdowns.accounts && (
                <div className="dropdown-menu">
                  {accounts.map(account => (
                    <MenuItem
                      key={account.id}
                      className="dropdown-item"
                      onClick={() => selectItem('selectedAccount', account) }
                    >
                      <div className="item-name">{account.name}</div>
                      <div className="item-details">{account.number}</div>
                    </MenuItem>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="form-group">
            <label>Организация</label>
            <div className="dropdown-container" ref={el => dropdownRefs.current.organizations = el}>
              <div className="select-field" onClick={() => toggleDropdown('organizations')}>
                {formData.selectedOrganization ? formData.selectedOrganization.name : 'Выберите организацию'}
                <span className={`arrow ${dropdowns.organizations ? 'open' : ''}`}>▼</span>
              </div>
              {dropdowns.organizations && (
                <div className="dropdown-menu">
                  {organizations.map(org => (
                    <MenuItem
                      key={org.id}
                      className="dropdown-item"
                      onClick={() => selectItem('selectedOrganization', org)}
                    >
                      <div className="item-name">{org.name}</div>
                    </MenuItem>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="form-group">
            <label>Склад</label>
            <div className="dropdown-container" ref={el => dropdownRefs.current.warehouses = el}>
              <div className="select-field" onClick={() => toggleDropdown('warehouses')}>
                {formData.selectedWarehouse ? formData.selectedWarehouse.name : 'Выберите склад'}
                <span className={`arrow ${dropdowns.warehouses ? 'open' : ''}`}>▼</span>
              </div>
              {dropdowns.warehouses && (
                <div className="dropdown-menu">
                  {warehouses.map(warehouse => (
                    <MenuItem
                      key={warehouse.id}
                      className="dropdown-item"
                      onClick={() => selectItem('selectedWarehouse', warehouse)}
                    >
                      <div className="item-name">{warehouse.name}</div>
                    </MenuItem>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="form-group">
            <label>Тип цены</label>
            <div className="dropdown-container" ref={el => dropdownRefs.current.priceTypes = el}>
              <div className="select-field" onClick={() => toggleDropdown('priceTypes')}>
                {formData.selectedPriceType ? formData.selectedPriceType.name : 'Выберите тип цены'}
                <span className={`arrow ${dropdowns.priceTypes ? 'open' : ''}`}>▼</span>
              </div>
              {dropdowns.priceTypes && (
                <div className="dropdown-menu">
                  {priceTypes.map(priceType => (
                    <MenuItem
                      key={priceType.id}
                      className="dropdown-item"
                      onClick={() => selectItem('selectedPriceType', priceType)}
                    >
                      <div className="item-name">{priceType.name}</div>
                    </MenuItem>
                  ))}
                </div>
              )}
            </div>
          </div>

         
          <div className="action-buttons">
            <Button 
              variant="contained" 
              className="btn" 
              onClick={handleCreateOrder}
              disabled={!isFormValid}
            >
            Создать заказ
            </Button>
            <Button 
              variant="contained" 
              className="btn" 
              onClick={handleCreateAndConduct}
              disabled={!isFormValid}
            >
              Создать и провести
            </Button>
          </div>
        </div>


        <div className="products-section">
          {!auth ? (
            <div className="token-placeholder">
              <div className="placeholder-content">
                <h2>Введите токен для доступа к товарам</h2>
                <p>Пожалуйста, введите токен авторизации в форме слева, чтобы просмотреть доступные товары.</p>
                <div className="placeholder-icon">🔐</div>
              </div>
            </div>
          ) : (
            <>
              <div className="products-header">
                <h2>Товары</h2>
                <div className="search-box">
                  <input
                    type="text"
                    placeholder="Поиск товаров..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="products-grid">
                {filteredProducts.map(product => {
                  const selectedProduct = formData.selectedProducts.find(p => p.id === product.id);
                  const currentQuantity = selectedProduct ? selectedProduct.orderQuantity : 0;
                  const isMaxQuantity = currentQuantity >= product.quantity;
                  const isOutOfStock = product.quantity === 0;
                  
                  return (
                    <div key={product.id} className={`product-card ${isOutOfStock ? 'out-of-stock' : ''}`}>
                      <div className="product-info">
                        <div className="product-name">{product.name}</div>
                        <div className="product-price">{product.price} ₽</div>
                        <div className={`product-stock ${isOutOfStock ? 'no-stock' : ''}`}>
                          {isOutOfStock ? 'Нет в наличии' : `Остаток: ${product.quantity}`}
                        </div>
                        {selectedProduct && (
                          <div className="selected-quantity">
                            Выбрано: {currentQuantity} из {product.quantity}
                          </div>
                        )}
                      </div>
                      <Button 
                        variant="contained"
                        className={`add-product-btn ${isMaxQuantity || isOutOfStock ? 'disabled' : ''}`}
                        onClick={() => addProduct(product)}
                        disabled={isMaxQuantity || isOutOfStock}
                      >
                        {isOutOfStock ? 'Нет в наличии' : isMaxQuantity ? 'Максимум' : 'Добавить'}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </>
          )}


          {auth && formData.selectedProducts.length > 0 && (
            <div className="selected-products">
                <h3>Выбранные товары ({formData.selectedProducts.length})</h3>
                <div className="selected-products-list">
                  {formData.selectedProducts.map(product => (
                    <div key={product.id} className="selected-product-item">
                      <span className="product-name">{product.name}</span>
                      <div className="product-controls">
                        <input
                          type="number"
                          min="1"
                          max={product.quantity}
                          value={product.orderQuantity}
                          onChange={(e) => updateProductQuantity(product.id, parseInt(e.target.value))}
                          className="quantity-input"
                        />
                        <span className="product-price">{product.price * product.orderQuantity} ₽</span>
                        <IconButton aria-label="delete" size="large" onClick={() => removeProduct(product.id)}>
                          <Delete />
                        </IconButton>
                      </div>
                    </div>
                  ))}
                </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

