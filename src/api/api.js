import axios from "axios";


const BASE_URL = 'https://app.tablecrm.com/api/v1';


const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});



export async function createOrder(formData) {
  try {

    const orderData = {
      token: formData.token,
      phone: formData.phone,
      account: formData.selectedAccount,
      organization: formData.selectedOrganization,
      warehouse: formData.selectedWarehouse,
      priceType: formData.selectedPriceType,
      goods: formData.selectedProducts.map(product => ({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: product.orderQuantity,
        total: product.price * product.orderQuantity
      }))
    };

    console.log('Sending order data:', orderData);


    const response = await api.post('/docs_sales/', orderData, {
      params: {
        token: formData.token
      }
    });

    console.log('Order created successfully:', response.data);
    return response.data;

  } catch (error) {
    console.error('Error creating order:', error);
    
  }
}


export async function createAndConductOrder(formData) {
  try {

    const orderResult = await createOrder(formData);
    

    console.log('Order created and conducted:', orderResult);
    return orderResult;

  } catch (error) {
    console.error('Error creating and conducting order:', error);
    throw error;
  }
}